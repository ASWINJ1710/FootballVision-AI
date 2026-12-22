import cv2
from pathlib import Path


class VideoWriter:
    """Write processed frames into an output video."""

    def __init__(
        self,
        output_path,
        fps,
        width,
        height,
        codec="mp4v",
    ):
        self.output_path = Path(output_path)
        self.output_path.parent.mkdir(
            parents=True,
            exist_ok=True,
        )

        self.fps = float(fps)
        self.width = int(width)
        self.height = int(height)

        if self.fps <= 0 or self.width <= 0 or self.height <= 0:
            raise ValueError("Invalid video output properties.")

        fourcc = cv2.VideoWriter_fourcc(*codec)

        self.writer = cv2.VideoWriter(
            str(self.output_path),
            fourcc,
            self.fps,
            (self.width, self.height),
        )

        if not self.writer.isOpened():
            raise ValueError(
                f"Unable to create output video: {self.output_path}"
            )

    def write_frame(self, frame):
        if self.writer is None:
            raise RuntimeError("Video writer is closed.")

        if frame is None:
            raise ValueError("Cannot write an empty frame.")

        if frame.shape[1] != self.width or frame.shape[0] != self.height:
            raise ValueError("Frame dimensions do not match output video.")

        self.writer.write(frame)

    def release(self):
        if self.writer is not None:
            self.writer.release()
            self.writer = None

    def __enter__(self):
        return self

    def __exit__(self, exc_type, exc_value, traceback):
        self.release()
