
import cv2


def extract_video_metadata(video_path):
    """
    Extract basic metadata from an uploaded video using OpenCV.
    """

    capture = cv2.VideoCapture(str(video_path))

    if not capture.isOpened():
        raise ValueError("Unable to open the uploaded video.")

    try:
        fps = capture.get(cv2.CAP_PROP_FPS)
        frame_count = capture.get(cv2.CAP_PROP_FRAME_COUNT)
        width = capture.get(cv2.CAP_PROP_FRAME_WIDTH)
        height = capture.get(cv2.CAP_PROP_FRAME_HEIGHT)

        if fps <= 0 or frame_count <= 0:
            raise ValueError("Invalid or unreadable video metadata.")

        duration_seconds = frame_count / fps

        return {
            "duration_seconds": round(duration_seconds, 2),
            "fps": round(fps, 3),
            "width": int(width),
            "height": int(height),
            "frame_count": int(frame_count),
        }

    finally:
        capture.release()
