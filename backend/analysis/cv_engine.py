"""Self-contained FootballVision-AI CV engine (YOLO + ByteTrack + Pitch Seg + H.264).

Supports:
- Installed 4-class player_detection: {0: 'ball', 1: 'goalkeeper', 2: 'player', 3: 'referee'}
- Future 5/6-class team-labeled player_detection: {0: 'goalkeeper_A', ..., 5: 'ball'}
- Installed pitch_segmentation: uses strictly the 'pitch' mask (class name == 'pitch')
- Real Ultralytics BYTETracker + lap persistent identities (PLAYER-001, GOALKEEPER-001, REFEREE-001, BALL-001)
- Clean circular-marker annotations (no confidence scores)
- FFmpeg libx264 H.264 MP4 output with decode verification
"""
from __future__ import annotations

from collections import Counter, deque
from dataclasses import dataclass, field
import inspect
import logging
import math
from pathlib import Path
import shutil
import subprocess
import time
from types import SimpleNamespace
from typing import Any, Callable, Deque, Dict, List, Optional, Tuple

import cv2
import numpy as np

logger = logging.getLogger(__name__)

# Project root: C:\Users\Aswin\FootballVision-AI
PROJECT_ROOT = Path(__file__).resolve().parent.parent.parent
DEFAULT_PLAYER_WEIGHTS = PROJECT_ROOT / "ml_models" / "player_detection" / "weights" / "best.pt"
DEFAULT_PITCH_WEIGHTS = PROJECT_ROOT / "ml_models" / "pitch_segmentation" / "weights" / "best.pt"
DEFAULT_BALL_WEIGHTS = PROJECT_ROOT / "ml_models" / "ball_detection" / "weights" / "best.pt"

ROLE_MAP = {
    "goalkeeper_A": ("team_A", "goalkeeper"),
    "goalkeeper_B": ("team_B", "goalkeeper"),
    "team_A": ("team_A", "player"),
    "team_B": ("team_B", "player"),
    "referee": ("referee", "referee"),
    "ball": ("ball", "ball"),
    "player": ("unknown", "player"),
    "goalkeeper": ("unknown", "goalkeeper"),
}

PALETTE_BGR = {
    "team_A": (255, 160, 40),
    "team_B": (60, 75, 245),
    "goalkeeper_A": (40, 220, 180),
    "goalkeeper_B": (40, 200, 255),
    "player": (255, 190, 60),
    "goalkeeper": (40, 220, 180),
    "referee": (255, 255, 255),
    "ball": (0, 255, 255),
    "unknown": (200, 200, 200),
}


def resolve_device() -> Tuple[str, Dict[str, Any]]:
    info: Dict[str, Any] = {
        "torch_version": None,
        "cuda_available": False,
        "device_name": "cpu",
        "device": "cpu",
    }
    try:
        import torch

        info["torch_version"] = torch.__version__
        info["cuda_available"] = bool(torch.cuda.is_available())
        if info["cuda_available"]:
            info["device"] = "cuda:0"
            info["device_name"] = torch.cuda.get_device_name(0)
    except Exception as exc:
        info["error"] = str(exc)
    return info["device"], info


def get_models_health() -> Dict[str, Any]:
    device, gpu_info = resolve_device()
    models = {}
    for key, path in (
        ("player_detection", DEFAULT_PLAYER_WEIGHTS),
        ("pitch_segmentation", DEFAULT_PITCH_WEIGHTS),
        ("ball_detection", DEFAULT_BALL_WEIGHTS),
    ):
        exists = path.is_file() and path.stat().st_size > 0
        models[key] = {
            "path": str(path),
            "available": exists,
            "status": "ready" if exists else "missing_weights",
            "size_mb": round(path.stat().st_size / (1024 * 1024), 2) if exists else 0.0,
        }
    return {
        "device": device,
        "gpu": gpu_info,
        "ffmpeg_available": bool(shutil.which("ffmpeg")),
        "models": models,
    }


@dataclass
class _Identity:
    app_id: str
    team: str
    role: str
    color_bgr: Tuple[int, int, int]
    votes: Counter = field(default_factory=Counter)
    team_votes: Counter = field(default_factory=Counter)
    jersey_samples: List[np.ndarray] = field(default_factory=list)
    frames: int = 0
    ball_touches: int = 0
    last_seen_frame: int = -1
    last_center: Tuple[float, float] = (0.0, 0.0)
    last_height: float = 0.0

    def observe(self, class_name: str) -> None:
        self.votes[class_name] += 1
        dominant, _ = self.votes.most_common(1)[0]
        base_team, self.role = ROLE_MAP.get(dominant, (self.team, self.role))
        if self.role == "player" and self.team_votes:
            self.team, _ = self.team_votes.most_common(1)[0]
        else:
            self.team = base_team
            key = dominant if dominant in PALETTE_BGR else self.team
            self.color_bgr = PALETTE_BGR.get(key, (200, 200, 200))
        self.frames += 1

    def add_jersey_sample(self, bgr: Optional[np.ndarray]) -> None:
        if bgr is not None and len(self.jersey_samples) < 25:
            self.jersey_samples.append(bgr)

    def mean_jersey_bgr(self) -> Optional[np.ndarray]:
        if not self.jersey_samples:
            return None
        return np.median(np.stack(self.jersey_samples, axis=0), axis=0)


def _extract_jersey_bgr(frame: np.ndarray, bbox: Tuple[float, float, float, float]) -> Optional[np.ndarray]:
    """Sample upper-torso jersey color in BGR, masking out green pitch background."""
    h, w = frame.shape[:2]
    x1, y1, x2, y2 = bbox
    bh = max(y2 - y1, 1.0)
    bw = max(x2 - x1, 1.0)
    cx1 = int(max(0, min(w - 1, round(x1 + 0.22 * bw))))
    cx2 = int(max(cx1 + 1, min(w, round(x2 - 0.22 * bw))))
    cy1 = int(max(0, min(h - 1, round(y1 + 0.18 * bh))))
    cy2 = int(max(cy1 + 1, min(h, round(y1 + 0.52 * bh))))
    crop = frame[cy1:cy2, cx1:cx2]
    if crop.size < 12:
        return None
    hsv = cv2.cvtColor(crop, cv2.COLOR_BGR2HSV)
    # Mask out typical green grass pixels
    grass = (hsv[:, :, 0] >= 35) & (hsv[:, :, 0] <= 85) & (hsv[:, :, 1] >= 40)
    fg = crop[~grass]
    if len(fg) < 6:
        fg = crop.reshape(-1, 3)
    return np.median(fg, axis=0).astype(np.float32)


def _bgr_to_hex(bgr: Tuple[int, int, int]) -> str:
    b, g, r = [int(max(0, min(255, round(v)))) for v in bgr]
    return f"#{r:02X}{g:02X}{b:02X}"


def _fit_two_teams(samples: List[np.ndarray]) -> Optional[Tuple[np.ndarray, np.ndarray]]:
    """Cluster sampled player jersey BGR colors into 2 teams using OpenCV k-means."""
    if len(samples) < 6:
        return None
    data = np.stack(samples, axis=0).astype(np.float32)
    criteria = (cv2.TERM_CRITERIA_EPS + cv2.TERM_CRITERIA_MAX_ITER, 20, 0.5)
    _compactness, _labels, centers = cv2.kmeans(
        data, 2, None, criteria, 5, cv2.KMEANS_PP_CENTERS
    )
    # Deterministic ordering so Team A and Team B don't swap across runs (sort by red channel)
    if centers[0][2] < centers[1][2]:
        return centers[1], centers[0]
    return centers[0], centers[1]


class _DetAdapter:
    def __init__(self, xyxy: np.ndarray, conf: np.ndarray, cls: np.ndarray) -> None:
        self.xyxy = xyxy
        self.conf = conf
        self.cls = cls

    @property
    def xywh(self) -> np.ndarray:
        if len(self.xyxy) == 0:
            return np.empty((0, 4), dtype=np.float32)
        w = self.xyxy[:, 2] - self.xyxy[:, 0]
        h = self.xyxy[:, 3] - self.xyxy[:, 1]
        cx = self.xyxy[:, 0] + w * 0.5
        cy = self.xyxy[:, 1] + h * 0.5
        return np.stack([cx, cy, w, h], axis=1).astype(np.float32)

    def __len__(self) -> int:
        return len(self.conf)

    def __getitem__(self, mask) -> "_DetAdapter":
        return _DetAdapter(self.xyxy[mask], self.conf[mask], self.cls[mask])


def _draw_clamped_label(
    canvas: np.ndarray, text: str, x: int, y: int, color_bgr: Tuple[int, int, int]
) -> None:
    h, w = canvas.shape[:2]
    font = cv2.FONT_HERSHEY_SIMPLEX
    scale = 0.45
    (tw, th), baseline = cv2.getTextSize(text, font, scale, 1)
    pad_x, pad_y = 3, 2
    x1 = max(2, min(w - tw - pad_x * 2 - 2, x - tw // 2 - pad_x))
    y1 = max(2, min(h - th - pad_y * 2 - baseline - 2, y - th - pad_y * 2))
    x2 = x1 + tw + pad_x * 2
    y2 = y1 + th + pad_y * 2 + baseline
    cv2.rectangle(canvas, (x1, y1), (x2, y2), (18, 18, 18), -1)
    cv2.rectangle(canvas, (x1, y1), (x2, y2), color_bgr, 1)
    cv2.putText(
        canvas, text, (x1 + pad_x, y2 - baseline - pad_y), font, scale, (255, 255, 255), 1, cv2.LINE_AA
    )


def _ensure_lap_fallback() -> None:
    """Provide a scipy-backed lap.lapjv shim only if Windows blocks _lapjv DLL."""
    import sys
    import types

    try:
        import lap  # noqa: F401
        return
    except Exception:
        logger.warning("Native lap DLL blocked or unavailable; using scipy linear_sum_assignment fallback.")

    from scipy.optimize import linear_sum_assignment

    def _lapjv_scipy(cost: np.ndarray, extend_cost: bool = False, cost_limit: float = np.inf):
        c = np.asarray(cost, dtype=np.float64)
        n_rows, n_cols = c.shape
        x = np.full(n_rows, -1, dtype=int)
        y = np.full(n_cols, -1, dtype=int)
        if n_rows == 0 or n_cols == 0:
            return 0.0, x, y
        # Pad with cost_limit when extend_cost=True or matrix is rectangular
        row_ind, col_ind = linear_sum_assignment(c)
        total = 0.0
        for r, col in zip(row_ind, col_ind):
            if c[r, col] <= cost_limit:
                x[r] = col
                y[col] = r
                total += float(c[r, col])
        return total, x, y

    shim = types.ModuleType("lap")
    shim.lapjv = _lapjv_scipy  # type: ignore[attr-defined]
    sys.modules["lap"] = shim


def run_cv_pipeline(
    input_video_path: Path,
    output_video_path: Path,
    frame_stride: int = 1,
    conf_threshold: float = 0.25,
    show_pitch_boundary: bool = True,
    show_ball_trajectory: bool = True,
    live_preview_path: Optional[Path] = None,
    progress_callback: Optional[Callable[[str, float, int, int, Optional[Dict[str, Any]]], None]] = None,
) -> Dict[str, Any]:
    """Run real YOLO detection + pitch filtering + ByteTrack + H.264 annotation."""
    _ensure_lap_fallback()
    from ultralytics import YOLO
    from ultralytics.trackers.byte_tracker import BYTETracker

    if not DEFAULT_PLAYER_WEIGHTS.is_file():
        raise FileNotFoundError(
            f"Player detection weights not found at {DEFAULT_PLAYER_WEIGHTS}"
        )

    device, gpu_info = resolve_device()
    cap = cv2.VideoCapture(str(input_video_path))
    if not cap.isOpened():
        raise ValueError(f"Unable to open video: {input_video_path}")

    fps = float(cap.get(cv2.CAP_PROP_FPS) or 25.0)
    if fps <= 0:
        fps = 25.0
    width = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH) or 0)
    height = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT) or 0)
    total_frames = int(cap.get(cv2.CAP_PROP_FRAME_COUNT) or 0)

    if width <= 0 or height <= 0:
        cap.release()
        raise ValueError("Invalid video frame dimensions.")

    if progress_callback:
        progress_callback("loading_models", 3.0, 0, total_frames, None)

    player_model = YOLO(str(DEFAULT_PLAYER_WEIGHTS))
    player_names = {int(k): str(v) for k, v in (player_model.names or {}).items()}

    pitch_model = None
    pitch_class_ids: set[int] = set()
    if DEFAULT_PITCH_WEIGHTS.is_file():
        pitch_model = YOLO(str(DEFAULT_PITCH_WEIGHTS))
        pitch_names = {int(k): str(v).lower() for k, v in (pitch_model.names or {}).items()}
        pitch_class_ids = {cid for cid, cname in pitch_names.items() if cname == "pitch"}

    args = SimpleNamespace(
        tracker_type="bytetrack",
        track_high_thresh=0.35,
        track_low_thresh=0.08,
        new_track_thresh=0.40,
        track_buffer=max(90, int(round(fps * 4.5))),  # ~4.5s occlusion memory
        match_thresh=0.85,
        fuse_score=True,
    )
    if "frame_rate" in inspect.signature(BYTETracker.__init__).parameters:
        tracker = BYTETracker(args=args, frame_rate=max(1, int(round(fps))))
    else:
        args.frame_rate = max(1, int(round(fps)))
        tracker = BYTETracker(args=args)

    tracker_to_app: Dict[int, str] = {}
    identities: Dict[str, _Identity] = {}
    counters: Dict[str, int] = {"player": 0, "goalkeeper": 0, "referee": 0}
    max_reid_gap_frames = max(120, int(round(fps * 6.0)))  # Re-ID lost players up to 6s
    reid_min_hits = 2
    ball_trajectory: Deque[Tuple[int, int]] = deque(maxlen=18)
    last_ball_pt: Optional[Tuple[int, int]] = None
    last_ball_frame: int = -999
    max_ball_jump_px = max(80.0, width * 0.08)  # Prevent cross-screen false-positive streaks
    ball_detections_count = 0
    pitch_filtered_total = 0

    # Shirt-color team clustering & ball possession / touch tracking
    team_centers: Optional[Tuple[np.ndarray, np.ndarray]] = None
    bootstrap_jerseys: List[np.ndarray] = []
    possession_frames: Dict[str, int] = {"team_A": 0, "team_B": 0}
    last_touch_player: Optional[str] = None
    last_touch_team: Optional[str] = None
    last_touch_frame: int = -999
    touch_cooldown_frames = max(10, int(round(fps * 0.6)))

    # Goal candidate detection (heuristic: ball entering left/right goal-mouth band at pace + cooldown)
    goal_events: List[Dict[str, Any]] = []
    score: Dict[str, int] = {"team_A": 0, "team_B": 0}
    last_goal_frame: int = -9999
    goal_cooldown_frames = max(150, int(round(fps * 15.0)))  # 15s cooldown between goals
    prev_ball_pt: Optional[Tuple[int, int]] = None
    prev_ball_frame: int = -999
    last_ball_speed_px_per_sec: float = 0.0

    output_video_path.parent.mkdir(parents=True, exist_ok=True)
    raw_tmp = output_video_path.with_suffix(".raw_tmp.mp4")
    writer = cv2.VideoWriter(
        str(raw_tmp), cv2.VideoWriter_fourcc(*"mp4v"), fps / max(1, frame_stride), (width, height)
    )

    frame_idx = 0
    frames_processed = 0
    t0 = time.perf_counter()
    last_emit = t0

    try:
        while True:
            ok, frame = cap.read()
            if not ok or frame is None:
                break
            if frame_idx % max(1, frame_stride) != 0:
                frame_idx += 1
                continue

            # 1. Pitch segmentation (strictly class == 'pitch')
            pitch_mask = None
            pitch_poly = None
            if pitch_model is not None:
                p_res = pitch_model.predict(
                    source=frame, conf=0.35, imgsz=640, device=device, verbose=False
                )
                if p_res and p_res[0].masks is not None and len(p_res[0].masks.data) > 0:
                    mdata = p_res[0].masks.data.cpu().numpy()
                    p_boxes = p_res[0].boxes
                    cls_list = (
                        p_boxes.cls.cpu().numpy().astype(int).tolist()
                        if (p_boxes is not None and p_boxes.cls is not None and len(p_boxes.cls) == len(mdata))
                        else []
                    )
                    combined = np.zeros((height, width), dtype=np.uint8)
                    matched = False
                    for i, m in enumerate(mdata):
                        if pitch_class_ids and cls_list and cls_list[i] not in pitch_class_ids:
                            continue
                        resized = cv2.resize(m, (width, height), interpolation=cv2.INTER_NEAREST)
                        combined[resized > 0.5] = 255
                        matched = True
                    # Only use the pitch mask for filtering/drawing when it covers most of the field
                    if matched and (np.count_nonzero(combined) / float(width * height)) >= 0.45:
                        pitch_mask = combined
                        contours, _ = cv2.findContours(
                            combined, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE
                        )
                        if contours:
                            pitch_poly = max(contours, key=cv2.contourArea).reshape(-1, 2).astype(np.int32)

            # 2. Player/Goalkeeper/Referee/Ball detection
            det_res = player_model.predict(
                source=frame, conf=conf_threshold, iou=0.45, imgsz=960, device=device, verbose=False
            )
            p_xyxy: List[List[float]] = []
            p_conf: List[float] = []
            p_cls: List[int] = []
            ball_cands: List[Tuple[float, Tuple[float, float, float, float]]] = []

            if det_res and det_res[0].boxes is not None and len(det_res[0].boxes) > 0:
                boxes = det_res[0].boxes
                xyxy = boxes.xyxy.cpu().numpy()
                confs = boxes.conf.cpu().numpy()
                clss = boxes.cls.cpu().numpy().astype(int)
                for b, c, cid in zip(xyxy, confs, clss):
                    cname = player_names.get(int(cid), "")
                    if cname == "ball":
                        ball_cands.append((float(c), (float(b[0]), float(b[1]), float(b[2]), float(b[3]))))
                        continue
                    # Optional pitch filtering using foot point (never drops if pitch unavailable)
                    if pitch_mask is not None:
                        fx = int(max(0, min(width - 1, round((b[0] + b[2]) / 2.0))))
                        fy = int(max(0, min(height - 1, round(b[3]))))
                        y1p, y2p = max(0, fy - 16), min(height, fy + 17)
                        x1p, x2p = max(0, fx - 16), min(width, fx + 17)
                        if not np.any(pitch_mask[y1p:y2p, x1p:x2p] > 0):
                            pitch_filtered_total += 1
                            continue
                    p_xyxy.append([float(b[0]), float(b[1]), float(b[2]), float(b[3])])
                    p_conf.append(float(c))
                    p_cls.append(int(cid))

            # 3. ByteTrack update
            if p_xyxy:
                adapter = _DetAdapter(
                    np.array(p_xyxy, dtype=np.float32),
                    np.array(p_conf, dtype=np.float32),
                    np.array(p_cls, dtype=np.float32),
                )
            else:
                adapter = _DetAdapter(
                    np.empty((0, 4), dtype=np.float32),
                    np.empty((0,), dtype=np.float32),
                    np.empty((0,), dtype=np.float32),
                )
            tracks = tracker.update(adapter, img=None)

            # 4. Annotate frame (clean circular markers + persistent IDs, NO confidence scores)
            canvas = frame.copy()
            if show_pitch_boundary and pitch_poly is not None:
                cv2.polylines(canvas, [pitch_poly], True, (60, 220, 120), 2, cv2.LINE_AA)

            frame_players: List[Tuple[_Identity, Tuple[float, float, float, float]]] = []
            used_app_ids_this_frame: set[str] = set()
            if tracks is not None and len(tracks) > 0:
                for row in tracks:
                    x1, y1, x2, y2 = float(row[0]), float(row[1]), float(row[2]), float(row[3])
                    tid = int(row[4])
                    cid = int(row[6])
                    cname = player_names.get(cid, "player")
                    team, role = ROLE_MAP.get(cname, ("unknown", "player"))
                    cx = (x1 + x2) / 2.0
                    cy = (y1 + y2) / 2.0
                    bh = max(y2 - y1, 1.0)
                    sample = _extract_jersey_bgr(frame, (x1, y1, x2, y2)) if role == "player" else None

                    ident: Optional[_Identity] = None
                    if tid in tracker_to_app:
                        candidate = identities[tracker_to_app[tid]]
                        if candidate.app_id not in used_app_ids_this_frame:
                            ident = candidate
                            ident.observe(cname)

                    # Spatio-appearance Re-ID: re-attach a new ByteTrack ID to a recently lost identity
                    if ident is None:
                        best_match: Optional[_Identity] = None
                        best_score = float("inf")
                        for existing in identities.values():
                            if existing.app_id in used_app_ids_this_frame:
                                continue
                            if existing.role != role:
                                continue
                            gap = frame_idx - existing.last_seen_frame
                            if gap <= 0 or gap > max_reid_gap_frames:
                                continue
                            # Allowed spatial drift grows gently with elapsed frames
                            max_dist = max(48.0, existing.last_height * 1.1) + min(gap, 90) * (width * 0.004)
                            dist = math.hypot(cx - existing.last_center[0], cy - existing.last_center[1])
                            if dist > max_dist:
                                continue
                            # Check bounding-box height consistency (avoid merging far & near players)
                            if existing.last_height > 0:
                                h_ratio = max(bh, existing.last_height) / max(min(bh, existing.last_height), 1.0)
                                if h_ratio > 1.75:
                                    continue
                            # Check shirt color similarity for outfield players
                            color_penalty = 0.0
                            if role == "player" and sample is not None:
                                prev_bgr = existing.mean_jersey_bgr()
                                if prev_bgr is not None:
                                    color_dist = float(np.linalg.norm(sample - prev_bgr))
                                    if color_dist > 85.0:
                                        continue
                                    color_penalty = color_dist * 0.8
                            match_score = dist + color_penalty + gap * 0.4
                            if match_score < best_score:
                                best_score = match_score
                                best_match = existing

                        if best_match is not None:
                            ident = best_match
                            tracker_to_app[tid] = ident.app_id
                            ident.observe(cname)
                        else:
                            counters[role] = counters.get(role, 0) + 1
                            app_id = f"{role.upper()}-{counters[role]:03d}"
                            color = PALETTE_BGR.get(cname, PALETTE_BGR.get(team, (200, 200, 200)))
                            ident = _Identity(app_id=app_id, team=team, role=role, color_bgr=color)
                            ident.observe(cname)
                            tracker_to_app[tid] = app_id
                            identities[app_id] = ident

                    used_app_ids_this_frame.add(ident.app_id)
                    ident.last_seen_frame = frame_idx
                    ident.last_center = (cx, cy)
                    ident.last_height = bh

                    # Shirt-color sampling & Team A / Team B assignment for outfield players
                    if ident.role == "player":
                        ident.add_jersey_sample(sample)
                        if team_centers is None and sample is not None:
                            bootstrap_jerseys.append(sample)
                            if len(bootstrap_jerseys) >= 18:
                                team_centers = _fit_two_teams(bootstrap_jerseys)
                        if team_centers is not None:
                            j_bgr = ident.mean_jersey_bgr()
                            if j_bgr is not None:
                                d_a = float(np.linalg.norm(j_bgr - team_centers[0]))
                                d_b = float(np.linalg.norm(j_bgr - team_centers[1]))
                                assigned = "team_A" if d_a <= d_b else "team_B"
                                ident.team_votes[assigned] += 1
                                ident.team, _ = ident.team_votes.most_common(1)[0]
                                c_vec = team_centers[0] if ident.team == "team_A" else team_centers[1]
                                ident.color_bgr = (int(c_vec[0]), int(c_vec[1]), int(c_vec[2]))

                    frame_players.append((ident, (x1, y1, x2, y2)))

                    # Only draw confirmed tracks (>= 2 frames) to avoid 1-frame phantom labels
                    if ident.frames < reid_min_hits:
                        continue

                    hx = int(max(0, min(width - 1, round(cx))))
                    hy = int(max(0, min(height - 1, round(y1 + 0.10 * bh))))
                    if ident.role == "goalkeeper":
                        cv2.circle(canvas, (hx, hy), 9, (0, 0, 0), 2, cv2.LINE_AA)
                        cv2.circle(canvas, (hx, hy), 8, ident.color_bgr, 2, cv2.LINE_AA)
                    else:
                        cv2.circle(canvas, (hx, hy), 7, (0, 0, 0), 2, cv2.LINE_AA)
                        cv2.circle(canvas, (hx, hy), 6, ident.color_bgr, -1, cv2.LINE_AA)
                    _draw_clamped_label(canvas, ident.app_id, hx, hy - 12, ident.color_bgr)

            ball_drawn_pt: Optional[Tuple[int, int]] = None
            if ball_cands:
                # Choose candidate closest to last ball position when available (suppresses ad-board false positives)
                if last_ball_pt is not None and (frame_idx - last_ball_frame) <= 10:
                    scored = []
                    for c, bb in ball_cands:
                        cx = (bb[0] + bb[2]) / 2.0
                        cy = (bb[1] + bb[3]) / 2.0
                        dist = math.hypot(cx - last_ball_pt[0], cy - last_ball_pt[1])
                        if dist <= max_ball_jump_px:
                            scored.append((c - dist / (max_ball_jump_px * 4.0), bb, int(round(cx)), int(round(cy))))
                    if scored:
                        _, bb, bx, by = max(scored, key=lambda x: x[0])
                        ball_trajectory.append((bx, by))
                        last_ball_pt = (bx, by)
                        last_ball_frame = frame_idx
                        ball_detections_count += 1
                    else:
                        bb = None
                else:
                    best_c, bb = max(ball_cands, key=lambda x: x[0])
                    bx = int(max(0, min(width - 1, round((bb[0] + bb[2]) / 2.0))))
                    by = int(max(0, min(height - 1, round((bb[1] + bb[3]) / 2.0))))
                    ball_trajectory.clear()
                    ball_trajectory.append((bx, by))
                    last_ball_pt = (bx, by)
                    last_ball_frame = frame_idx
                    ball_detections_count += 1

                if bb is not None:
                    ball_drawn_pt = (bx, by)
                    # Estimate instantaneous ball speed for goal-shot detection
                    if prev_ball_pt is not None and frame_idx > prev_ball_frame:
                        dt_s = (frame_idx - prev_ball_frame) / max(fps, 1.0)
                        if dt_s > 0:
                            last_ball_speed_px_per_sec = (
                                math.hypot(bx - prev_ball_pt[0], by - prev_ball_pt[1]) / dt_s
                            )
                    prev_ball_pt = (bx, by)
                    prev_ball_frame = frame_idx

                    if show_ball_trajectory and len(ball_trajectory) >= 2:
                        pts = list(ball_trajectory)
                        for i in range(1, len(pts)):
                            cv2.line(canvas, pts[i - 1], pts[i], (0, 220, 255), 2, cv2.LINE_AA)
                    cv2.circle(canvas, (bx, by), 9, (0, 0, 0), 2, cv2.LINE_AA)
                    cv2.circle(canvas, (bx, by), 7, (0, 255, 255), 2, cv2.LINE_AA)
                    _draw_clamped_label(canvas, "BALL-001", bx, by - 13, (0, 255, 255))

            # Ball possession & per-player touch count based on proximity to ball
            if ball_drawn_pt is not None and frame_players:
                bx, by = ball_drawn_pt
                nearest_ident: Optional[_Identity] = None
                nearest_dist = float("inf")
                for ident, (px1, py1, px2, py2) in frame_players:
                    if ident.role not in {"player", "goalkeeper"}:
                        continue
                    fx = (px1 + px2) / 2.0
                    fy = py2
                    ph = max(py2 - py1, 1.0)
                    dist = math.hypot(bx - fx, by - fy)
                    if dist <= max(35.0, ph * 0.50) and dist < nearest_dist:
                        nearest_dist = dist
                        nearest_ident = ident

                if nearest_ident is not None:
                    if nearest_ident.team in possession_frames:
                        possession_frames[nearest_ident.team] += 1
                    if (
                        nearest_ident.app_id != last_touch_player
                        or (frame_idx - last_touch_frame) >= touch_cooldown_frames
                    ):
                        nearest_ident.ball_touches += 1
                        last_touch_player = nearest_ident.app_id
                        last_touch_team = nearest_ident.team if nearest_ident.team in {"team_A", "team_B"} else last_touch_team
                        last_touch_frame = frame_idx

            # Heuristic goal-candidate detection (requires active shot near left/right goal-mouth band)
            if (
                ball_drawn_pt is not None
                and last_touch_team in {"team_A", "team_B"}
                and (frame_idx - last_touch_frame) <= int(round(fps * 4.0))
                and (frame_idx - last_goal_frame) >= goal_cooldown_frames
            ):
                bx, by = ball_drawn_pt
                in_vertical_goal_band = (0.28 * height) <= by <= (0.72 * height)
                in_left_goal_zone = bx <= (0.045 * width)
                in_right_goal_zone = bx >= (0.955 * width)
                fast_shot = last_ball_speed_px_per_sec >= (width * 0.35)
                if in_vertical_goal_band and (in_left_goal_zone or in_right_goal_zone) and fast_shot:
                    scoring_team = last_touch_team
                    score[scoring_team] += 1
                    last_goal_frame = frame_idx
                    ts_sec = round(frame_idx / max(fps, 1.0), 2)
                    goal_events.append(
                        {
                            "frame_number": frame_idx,
                            "timestamp_sec": ts_sec,
                            "team": scoring_team,
                            "scorer_player_id": last_touch_player,
                            "side": "left" if in_left_goal_zone else "right",
                            "ball_speed_px_per_sec": round(last_ball_speed_px_per_sec, 1),
                            "method": "heuristic_goal_zone",
                        }
                    )

            writer.write(canvas)
            frames_processed += 1
            frame_idx += 1

            now = time.perf_counter()
            if progress_callback and (now - last_emit >= 0.8 or frame_idx == total_frames):
                # Save live annotated frame preview for real-time browser display
                if live_preview_path is not None:
                    try:
                        live_preview_path.parent.mkdir(parents=True, exist_ok=True)
                        tmp_prev = live_preview_path.with_suffix(".tmp.jpg")
                        preview_frame = canvas
                        if width > 960:
                            scale = 960.0 / width
                            preview_frame = cv2.resize(
                                canvas, (960, int(round(height * scale))), interpolation=cv2.INTER_AREA
                            )
                        cv2.imwrite(str(tmp_prev), preview_frame, [int(cv2.IMWRITE_JPEG_QUALITY), 75])
                        tmp_prev.replace(live_preview_path)
                    except Exception as exc:
                        logger.debug("Live preview write skipped: %s", exc)

                elapsed_so_far = max(now - t0, 1e-6)
                total_poss_now = possession_frames["team_A"] + possession_frames["team_B"]
                live_player_stats = sorted(
                    [
                        {
                            "player_id": ident.app_id,
                            "team": ident.team,
                            "role": ident.role,
                            "ball_touches": ident.ball_touches,
                            "frames_tracked": ident.frames,
                            "color_hex": _bgr_to_hex(ident.color_bgr),
                        }
                        for ident in identities.values()
                    ],
                    key=lambda item: (-item["ball_touches"], -item["frames_tracked"]),
                )[:25]
                confirmed_now = [i for i in identities.values() if i.frames >= reid_min_hits]
                live_summary = {
                    "device": device,
                    "gpu_name": gpu_info.get("device_name"),
                    "processing_fps": round(frames_processed / elapsed_so_far, 2),
                    "unique_players": sum(1 for i in confirmed_now if i.role == "player"),
                    "unique_goalkeepers": sum(1 for i in confirmed_now if i.role == "goalkeeper"),
                    "unique_referees": sum(1 for i in confirmed_now if i.role == "referee"),
                    "ball_detections": ball_detections_count,
                    "pitch_segmentation_used": pitch_model is not None,
                    "pitch_filtered_detections": pitch_filtered_total,
                    "score": dict(score),
                    "goal_events": list(goal_events),
                    "player_stats": live_player_stats,
                    "team_colors": {
                        "team_A": _bgr_to_hex(tuple(int(v) for v in team_centers[0])) if team_centers is not None else "#28A0FF",
                        "team_B": _bgr_to_hex(tuple(int(v) for v in team_centers[1])) if team_centers is not None else "#F54B3C",
                    },
                    "possession": {
                        "team_A_pct": round((possession_frames["team_A"] / total_poss_now) * 100.0, 1) if total_poss_now > 0 else None,
                        "team_B_pct": round((possession_frames["team_B"] / total_poss_now) * 100.0, 1) if total_poss_now > 0 else None,
                        "team_A_frames": possession_frames["team_A"],
                        "team_B_frames": possession_frames["team_B"],
                        "total_possessed_frames": total_poss_now,
                    },
                }
                pct = 5.0 + (frame_idx / max(total_frames, 1)) * 82.0
                progress_callback("processing", min(pct, 87.0), frames_processed, total_frames, live_summary)
                last_emit = now
    finally:
        cap.release()
        writer.release()

    if progress_callback:
        progress_callback("encoding", 90.0, frames_processed, total_frames, None)

    ffmpeg_path = shutil.which("ffmpeg")
    if not ffmpeg_path:
        raise RuntimeError("FFmpeg not found on PATH; cannot encode H.264 MP4.")

    proc = subprocess.run(
        [
            ffmpeg_path,
            "-y",
            "-i",
            str(raw_tmp),
            "-c:v",
            "libx264",
            "-preset",
            "fast",
            "-crf",
            "23",
            "-pix_fmt",
            "yuv420p",
            "-movflags",
            "+faststart",
            "-an",
            str(output_video_path),
        ],
        capture_output=True,
        text=True,
    )
    if proc.returncode != 0 or not output_video_path.is_file():
        raise RuntimeError(f"H.264 encoding failed: {(proc.stderr or '')[-400:]}")
    if raw_tmp.exists():
        raw_tmp.unlink()

    total_poss = possession_frames["team_A"] + possession_frames["team_B"]
    team_a_pct = round((possession_frames["team_A"] / total_poss) * 100.0, 1) if total_poss > 0 else None
    team_b_pct = round((possession_frames["team_B"] / total_poss) * 100.0, 1) if total_poss > 0 else None

    team_colors = {
        "team_A": _bgr_to_hex(tuple(int(v) for v in team_centers[0])) if team_centers is not None else "#28A0FF",
        "team_B": _bgr_to_hex(tuple(int(v) for v in team_centers[1])) if team_centers is not None else "#F54B3C",
    }

    confirmed_all = [ident for ident in identities.values() if ident.frames >= reid_min_hits]
    player_stats = sorted(
        [
            {
                "player_id": ident.app_id,
                "team": ident.team,
                "role": ident.role,
                "ball_touches": ident.ball_touches,
                "frames_tracked": ident.frames,
                "color_hex": _bgr_to_hex(ident.color_bgr),
            }
            for ident in confirmed_all
        ],
        key=lambda item: (-item["ball_touches"], -item["frames_tracked"]),
    )

    elapsed = max(time.perf_counter() - t0, 1e-6)
    return {
        "device": device,
        "gpu_name": gpu_info.get("device_name"),
        "frames_processed": frames_processed,
        "total_frames": total_frames,
        "processing_fps": round(frames_processed / elapsed, 2),
        "elapsed_seconds": round(elapsed, 2),
        "unique_players": sum(1 for i in confirmed_all if i.role == "player"),
        "unique_goalkeepers": sum(1 for i in confirmed_all if i.role == "goalkeeper"),
        "unique_referees": sum(1 for i in confirmed_all if i.role == "referee"),
        "ball_detections": ball_detections_count,
        "pitch_segmentation_used": pitch_model is not None,
        "pitch_filtered_detections": pitch_filtered_total,
        "player_model_classes": player_names,
        "output_file_size_bytes": output_video_path.stat().st_size,
        "team_colors": team_colors,
        "possession": {
            "team_A_pct": team_a_pct,
            "team_B_pct": team_b_pct,
            "team_A_frames": possession_frames["team_A"],
            "team_B_frames": possession_frames["team_B"],
            "total_possessed_frames": total_poss,
        },
        "score": score,
        "goal_events": goal_events,
        "player_stats": player_stats,
    }
