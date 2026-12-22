from pathlib import Path

from video_processing.video_reader import VideoReader
from video_processing.frame_extractor import FrameExtractor
from video_processing.video_writer import VideoWriter


class VideoProcessingPipeline:
    """Coordinate video reading, frame extraction and video writing."""

    def __init__(self, video_path, output_dir):
        self.video_path = Path(video_path)
        self.output_dir = Path(output_dir)

        self.frames_dir = self.output_dir / "frames"
        self.output_video = self.output_dir / "annotated_test.mp4"

    def process(self, interval_seconds=1, max_frames=10):
        if not self.video_path.exists():
            raise FileNotFoundError(
                f"Input video not found: {self.video_path}"
            )

        with VideoReader(self.video_path) as reader:
            metadata = reader.get_metadata()

        extractor = FrameExtractor(
            self.video_path,
            self.frames_dir,
        )

        extraction = extractor.extract_frames(
            interval_seconds=interval_seconds,
            max_frames=max_frames,
        )

        import cv2

        image_files = sorted(self.frames_dir.glob("*.jpg"))

        if not image_files:
            raise RuntimeError("No frames were extracted.")

        first_frame = cv2.imread(str(image_files[0]))

        if first_frame is None:
            raise RuntimeError("Unable to read extracted frame.")

        height, width = first_frame.shape[:2]

        writer = VideoWriter(
            self.output_video,
            fps=10,
            width=width,
            height=height,
        )

        try:
            for image_path in image_files:
                frame = cv2.imread(str(image_path))

                if frame is None:
                    raise RuntimeError(
                        f"Unable to read frame: {image_path}"
                    )

                cv2.putText(
                    frame,
                    "FootballVision-AI | Pipeline Test",
                    (30, 50),
                    cv2.FONT_HERSHEY_SIMPLEX,
                    0.8,
                    (0, 255, 0),
                    2,
                )

                writer.write_frame(frame)

        finally:
            writer.release()

        return {
            "status": "completed",
            "input_video": self.video_path.name,
            "metadata": metadata,
            "extraction": extraction,
            "output_video": str(self.output_video),
        }
