import cv2
import numpy as np


class PitchBoundaryFilter:
    def __init__(
        self,
        min_green_ratio=0.45,
        patch_radius=5
    ):
        self.min_green_ratio = min_green_ratio
        self.patch_radius = patch_radius
        self.last_diagnostics = []

    def create_pitch_mask(self, frame):
        hsv = cv2.cvtColor(frame, cv2.COLOR_BGR2HSV)

        mask = cv2.inRange(
            hsv,
            np.array([20, 35, 35]),
            np.array([100, 255, 255])
        )

        kernel = np.ones((5, 5), np.uint8)

        mask = cv2.morphologyEx(
            mask, cv2.MORPH_CLOSE, kernel, iterations=2
        )

        mask = cv2.morphologyEx(
            mask, cv2.MORPH_OPEN, kernel, iterations=1
        )

        return mask

    def filter_detections(self, frame, detections):
        mask = self.create_pitch_mask(frame)

        accepted = []
        rejected = []
        self.last_diagnostics = []

        height, width = mask.shape

        for detection in detections:
            x1, y1, x2, y2 = map(int, detection["bbox"])

            foot_x = (x1 + x2) // 2
            foot_y = y2 - 2

            if not (0 <= foot_x < width and 0 <= foot_y < height):
                rejected.append(detection)
                continue

            r = self.patch_radius

            patch = mask[
                max(0, foot_y-r):min(height, foot_y+r+1),
                max(0, foot_x-r):min(width, foot_x+r+1)
            ]

            green_ratio = (
                np.count_nonzero(patch) / patch.size
                if patch.size else 0
            )

            is_accepted = green_ratio >= self.min_green_ratio

            self.last_diagnostics.append({
                "bbox": detection["bbox"],
                "confidence": detection["confidence"],
                "green_ratio": round(float(green_ratio), 3),
                "accepted": is_accepted
            })

            if is_accepted:
                accepted.append(detection)
            else:
                rejected.append(detection)

        return accepted, rejected, mask
