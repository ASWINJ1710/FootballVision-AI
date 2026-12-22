import cv2
import numpy as np
from scipy.optimize import linear_sum_assignment

from tracking.services.appearance_extractor import AppearanceExtractor


class IoUTracker:
    def __init__(
        self,
        iou_threshold=0.10,
        max_age=30,
        min_hits=1,
        max_center_distance=120,
        max_match_cost=0.85,
        appearance_weight=0.25
    ):
        self.iou_threshold = iou_threshold
        self.max_age = max_age
        self.min_hits = min_hits
        self.max_center_distance = max_center_distance
        self.max_match_cost = max_match_cost
        self.appearance_weight = appearance_weight

        self.tracks = {}
        self.next_id = 1

        self.appearance_extractor = AppearanceExtractor()

        self.F = np.eye(8, dtype=np.float64)
        self.F[:4, 4:] = np.eye(4)

        self.H = np.zeros((4, 8), dtype=np.float64)
        self.H[:4, :4] = np.eye(4)

        self.Q = np.eye(8, dtype=np.float64) * 2.0
        self.R = np.eye(4, dtype=np.float64) * 10.0

    @staticmethod
    def bbox_to_measurement(box):
        x1, y1, x2, y2 = map(float, box)

        return np.array([
            (x1 + x2) / 2,
            (y1 + y2) / 2,
            max(1.0, x2 - x1),
            max(1.0, y2 - y1)
        ], dtype=np.float64)

    @staticmethod
    def state_to_bbox(state):
        cx, cy, width, height = state[:4]

        width = max(1.0, width)
        height = max(1.0, height)

        return [
            int(round(cx - width / 2)),
            int(round(cy - height / 2)),
            int(round(cx + width / 2)),
            int(round(cy + height / 2))
        ]

    @staticmethod
    def calculate_iou(box_a, box_b):
        ax1, ay1, ax2, ay2 = box_a
        bx1, by1, bx2, by2 = box_b

        x1 = max(ax1, bx1)
        y1 = max(ay1, by1)
        x2 = min(ax2, bx2)
        y2 = min(ay2, by2)

        intersection = max(0, x2 - x1) * max(0, y2 - y1)

        area_a = max(0, ax2 - ax1) * max(0, ay2 - ay1)
        area_b = max(0, bx2 - bx1) * max(0, by2 - by1)

        union = area_a + area_b - intersection

        return intersection / union if union > 0 else 0.0

    def predict(self, track):
        track["state"] = self.F @ track["state"]

        track["P"] = (
            self.F @ track["P"] @ self.F.T + self.Q
        )

        track["state"][2:4] = np.maximum(
            track["state"][2:4], 1.0
        )

        track["bbox"] = self.state_to_bbox(track["state"])
        track["missed"] += 1
        track["age"] += 1

    def correct(self, track, detection):
        measurement = self.bbox_to_measurement(
            detection["bbox"]
        )

        innovation = measurement - self.H @ track["state"]

        S = self.H @ track["P"] @ self.H.T + self.R
        K = track["P"] @ self.H.T @ np.linalg.inv(S)

        track["state"] += K @ innovation

        identity = np.eye(8)
        residual = identity - K @ self.H

        track["P"] = (
            residual @ track["P"] @ residual.T
            + K @ self.R @ K.T
        )

        track["bbox"] = self.state_to_bbox(track["state"])
        track["confidence"] = detection["confidence"]
        track["missed"] = 0
        track["hits"] += 1

        new_feature = detection.get("appearance")

        if new_feature is not None:
            old_feature = track["appearance"]

            if old_feature is None:
                track["appearance"] = new_feature.copy()
            else:
                alpha = 0.90

                updated = (
                    alpha * old_feature
                    + (1.0 - alpha) * new_feature
                )

                norm = np.sum(updated)

                if norm > 0:
                    updated /= norm

                track["appearance"] = updated.astype(
                    np.float32
                )

    def create_track(self, detection):
        measurement = self.bbox_to_measurement(
            detection["bbox"]
        )

        state = np.zeros(8, dtype=np.float64)
        state[:4] = measurement

        track_id = f"PLAYER-{self.next_id:03d}"
        self.next_id += 1

        feature = detection.get("appearance")

        self.tracks[track_id] = {
            "track_id": track_id,
            "state": state,
            "P": np.eye(8, dtype=np.float64) * 10.0,
            "bbox": detection["bbox"],
            "confidence": detection["confidence"],
            "appearance": (
                feature.copy() if feature is not None else None
            ),
            "age": 1,
            "hits": 1,
            "missed": 0
        }

    def calculate_match_cost(self, track, detection):
        detected_box = detection["bbox"]

        iou = self.calculate_iou(
            track["bbox"], detected_box
        )

        detected_center = self.bbox_to_measurement(
            detected_box
        )[:2]

        predicted_center = track["state"][:2]

        distance = float(
            np.linalg.norm(
                predicted_center - detected_center
            )
        )

        if (
            iou < self.iou_threshold
            and distance > self.max_center_distance
        ):
            return None

        motion_cost = min(
            1.0,
            distance / self.max_center_distance
        )

        iou_cost = 1.0 - iou

        old_feature = track["appearance"]
        new_feature = detection.get("appearance")

        if old_feature is not None and new_feature is not None:
            similarity = self.appearance_extractor.similarity(
                old_feature, new_feature
            )

            appearance_cost = 1.0 - similarity

            cost = (
                0.40 * motion_cost
                + 0.35 * iou_cost
                + self.appearance_weight * appearance_cost
            )
        else:
            cost = (
                0.55 * motion_cost
                + 0.45 * iou_cost
            )

        return float(cost)

    def update(self, detections, frame=None):
        if frame is not None:
            for detection in detections:
                detection["appearance"] = (
                    self.appearance_extractor.extract(
                        frame, detection["bbox"]
                    )
                )

        for detection in detections:
            detection.setdefault("appearance", None)

        for track in self.tracks.values():
            self.predict(track)

        track_ids = list(self.tracks.keys())

        matched_detections = set()

        if track_ids and detections:
            cost_matrix = np.full(
                (len(track_ids), len(detections)),
                1e6,
                dtype=np.float64
            )

            for row, track_id in enumerate(track_ids):
                track = self.tracks[track_id]

                for col, detection in enumerate(detections):
                    cost = self.calculate_match_cost(
                        track, detection
                    )

                    if cost is not None:
                        cost_matrix[row, col] = cost

            rows, cols = linear_sum_assignment(cost_matrix)

            for row, col in zip(rows, cols):
                cost = cost_matrix[row, col]

                if cost > self.max_match_cost:
                    continue

                track_id = track_ids[row]

                self.correct(
                    self.tracks[track_id],
                    detections[col]
                )

                matched_detections.add(col)

        for index, detection in enumerate(detections):
            if index not in matched_detections:
                self.create_track(detection)

        expired = [
            track_id
            for track_id, track in self.tracks.items()
            if track["missed"] > self.max_age
        ]

        for track_id in expired:
            del self.tracks[track_id]

        return [
            {
                "track_id": track_id,
                "bbox": track["bbox"],
                "confidence": track["confidence"],
                "hits": track["hits"]
            }
            for track_id, track in self.tracks.items()
            if track["missed"] == 0
            and track["hits"] >= self.min_hits
        ]
