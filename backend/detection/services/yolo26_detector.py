import cv2
import numpy as np
from pathlib import Path
import threading


class YOLO26Detector:
    def __init__(
        self,
        model_path=None,
        confidence_threshold=0.25,
        nms_threshold=0.45
    ):
        if model_path is None:
            model_path = (
                Path(__file__).resolve().parents[1]
                / "models"
                / "yolo26n.onnx"
            )

        self.model_path = str(model_path)
        self.confidence_threshold = confidence_threshold
        self.nms_threshold = nms_threshold

        self.net = cv2.dnn.readNetFromONNX(
            self.model_path
        )

        self.net.setPreferableBackend(
            cv2.dnn.DNN_BACKEND_OPENCV
        )
        self.net.setPreferableTarget(
            cv2.dnn.DNN_TARGET_CPU
        )

        self.lock = threading.Lock()

        print("YOLO26 loaded:", self.model_path)

    def detect(self, frame):
        if frame is None or frame.size == 0:
            raise ValueError("Invalid input frame")

        height, width = frame.shape[:2]

        blob = cv2.dnn.blobFromImage(
            frame,
            scalefactor=1.0 / 255.0,
            size=(640, 640),
            swapRB=True,
            crop=False
        )

        with self.lock:
            self.net.setInput(blob)
            output = self.net.forward()

        predictions = output.reshape(-1, 6)

        scale_x = width / 640.0
        scale_y = height / 640.0

        boxes = []
        scores = []

        for prediction in predictions:
            x1, y1, x2, y2, confidence, class_id = (
                prediction.tolist()
            )

            if int(class_id) != 0:
                continue

            if confidence < self.confidence_threshold:
                continue

            x1 = max(0, min(width, int(x1 * scale_x)))
            y1 = max(0, min(height, int(y1 * scale_y)))
            x2 = max(0, min(width, int(x2 * scale_x)))
            y2 = max(0, min(height, int(y2 * scale_y)))

            if x2 <= x1 or y2 <= y1:
                continue

            boxes.append([
                x1,
                y1,
                x2 - x1,
                y2 - y1
            ])

            scores.append(float(confidence))

        if not boxes:
            return []

        indices = cv2.dnn.NMSBoxes(
            boxes,
            scores,
            self.confidence_threshold,
            self.nms_threshold
        )

        if len(indices) == 0:
            return []

        indices = np.array(indices).flatten()

        detections = []

        for index in indices:
            x, y, box_width, box_height = boxes[index]

            detections.append({
                "bbox": [
                    x,
                    y,
                    x + box_width,
                    y + box_height
                ],
                "confidence": round(scores[index], 4),
                "class_id": 0,
                "class_name": "person"
            })

        return detections

    @staticmethod
    def draw_detections(frame, detections):
        annotated = frame.copy()

        for detection in detections:
            x1, y1, x2, y2 = detection["bbox"]

            cv2.rectangle(
                annotated,
                (x1, y1),
                (x2, y2),
                (0, 255, 0),
                2
            )

            label = (
                f"PLAYER {detection['confidence']:.2f}"
            )

            cv2.putText(
                annotated,
                label,
                (x1, max(20, y1 - 8)),
                cv2.FONT_HERSHEY_SIMPLEX,
                0.55,
                (0, 255, 0),
                2
            )

        return annotated
