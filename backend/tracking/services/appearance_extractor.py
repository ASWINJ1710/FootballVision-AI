import cv2
import numpy as np


class AppearanceExtractor:
    def __init__(self, bins=(16, 8), min_crop_size=8):
        self.bins = bins
        self.min_crop_size = min_crop_size

    def extract(self, frame, bbox):
        height, width = frame.shape[:2]

        x1, y1, x2, y2 = map(int, bbox)

        x1 = max(0, min(x1, width))
        y1 = max(0, min(y1, height))
        x2 = max(0, min(x2, width))
        y2 = max(0, min(y2, height))

        if (
            x2 - x1 < self.min_crop_size
            or y2 - y1 < self.min_crop_size
        ):
            return None

        crop = frame[y1:y2, x1:x2]

        if crop.size == 0:
            return None

        # Focus on the upper body, where jersey appearance is useful.
        upper_body = crop[:max(1, int(crop.shape[0] * 0.65)), :]

        hsv = cv2.cvtColor(
            upper_body,
            cv2.COLOR_BGR2HSV
        )

        histogram = cv2.calcHist(
            [hsv],
            [0, 1],
            None,
            list(self.bins),
            [0, 180, 0, 256]
        )

        cv2.normalize(
            histogram,
            histogram,
            alpha=1.0,
            norm_type=cv2.NORM_L1
        )

        return histogram.flatten().astype(np.float32)

    @staticmethod
    def similarity(feature_a, feature_b):
        if feature_a is None or feature_b is None:
            return 0.0

        if feature_a.shape != feature_b.shape:
            return 0.0

        distance = cv2.compareHist(
            feature_a.astype(np.float32),
            feature_b.astype(np.float32),
            cv2.HISTCMP_BHATTACHARYYA
        )

        return float(max(0.0, min(1.0, 1.0 - distance)))
