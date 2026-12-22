import cv2
from pathlib import Path


class VideoReader:
    """Read video files and expose metadata and frame access."""

    def __init__(self, video_path):
        self.video_path = Path(video_path)
        self.capture = None

        if not self.video_path.exists():
            raise FileNotFoundError(
                f"Video file not found: {self.video_path}"
            )

        self.open()

    def open(self):
        self.capture = cv2.VideoCapture(str(self.video_path))

        if not self.capture.isOpened():
            raise ValueError(
                f"Unable to open video: {self.video_path}"
            )

    def get_metadata(self):
        if self.capture is None:
            raise RuntimeError("Video is not open.")

        fps = self.capture.get(cv2.CAP_PROP_FPS)
        frame_count = self.capture.get(cv2.CAP_PROP_FRAME_COUNT)

        return {
            "fps": fps,
            "frame_count": int(frame_count),
            "width": int(
                self.capture.get(cv2.CAP_PROP_FRAME_WIDTH)
            ),
            "height": int(
                self.capture.get(cv2.CAP_PROP_FRAME_HEIGHT)
            ),
            "duration_seconds": (
                frame_count / fps if fps > 0 else 0
            ),
        }

    def read_frame(self):
        if self.capture is None:
            raise RuntimeError("Video is not open.")

        success, frame = self.capture.read()

        if not success:
            return None

        return frame

    def read_frame_at(self, frame_number):
        if self.capture is None:
            raise RuntimeError("Video is not open.")

        self.capture.set(
            cv2.CAP_PROP_POS_FRAMES,
            frame_number
        )

        success, frame = self.capture.read()

        if not success:
            return None

        return frame

    def release(self):
        if self.capture is not None:
            self.capture.release()
            self.capture = None

    def __enter__(self):
        return self

    def __exit__(self, exc_type, exc_value, traceback):
        self.release()
