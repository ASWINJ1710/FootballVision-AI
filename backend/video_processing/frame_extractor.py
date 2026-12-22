import cv2
from pathlib import Path


class FrameExtractor:
    """Extract selected frames from a video and save them as images."""

    def __init__(self, video_path, output_dir):
        self.video_path = Path(video_path)
        self.output_dir = Path(output_dir)

        if not self.video_path.exists():
            raise FileNotFoundError(
                f"Video not found: {self.video_path}"
            )

        self.output_dir.mkdir(parents=True, exist_ok=True)

    def extract_frames(
        self,
        interval_seconds=1,
        max_frames=None,
        image_format="jpg",
        jpeg_quality=90,
    ):
        if interval_seconds <= 0:
            raise ValueError(
                "interval_seconds must be greater than zero."
            )

        capture = cv2.VideoCapture(str(self.video_path))

        if not capture.isOpened():
            raise ValueError("Unable to open input video.")

        fps = capture.get(cv2.CAP_PROP_FPS)

        if fps <= 0:
            capture.release()
            raise ValueError("Invalid video FPS.")

        frame_interval = max(1, round(fps * interval_seconds))

        extracted_count = 0
        frame_number = 0

        try:
            while True:
                success, frame = capture.read()

                if not success:
                    break

                if frame_number % frame_interval == 0:
                    filename = (
                        f"frame_{frame_number:08d}.{image_format}"
                    )

                    output_path = self.output_dir / filename

                    if image_format.lower() in ("jpg", "jpeg"):
                        saved = cv2.imwrite(
                            str(output_path),
                            frame,
                            [cv2.IMWRITE_JPEG_QUALITY, jpeg_quality],
                        )
                    else:
                        saved = cv2.imwrite(
                            str(output_path),
                            frame,
                        )

                    if not saved:
                        raise IOError(
                            f"Failed to save frame: {output_path}"
                        )

                    extracted_count += 1

                    if (
                        max_frames is not None
                        and extracted_count >= max_frames
                    ):
                        break

                frame_number += 1

        finally:
            capture.release()

        return {
            "video": self.video_path.name,
            "output_directory": str(self.output_dir),
            "frames_extracted": extracted_count,
            "interval_seconds": interval_seconds,
            "frame_interval": frame_interval,
        }
