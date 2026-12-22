"""REST API views connecting the React frontend to the real CV pipeline."""
from __future__ import annotations

import json
from pathlib import Path
import threading
import uuid

from django.conf import settings
from django.shortcuts import get_object_or_404
from django.utils import timezone
from rest_framework import status
from rest_framework.parsers import FormParser, JSONParser, MultiPartParser
from rest_framework.response import Response
from rest_framework.views import APIView

from matches.models import Match, MatchVideo, Team

from .cv_engine import get_models_health, run_cv_pipeline
from .models import AnalysisJob
from .serializers import AnalysisJobSerializer


def _execute_job_in_background(job_id: str) -> None:
    job = AnalysisJob.objects.select_related("match", "video").get(id=job_id)
    job.status = AnalysisJob.Status.PROCESSING
    job.current_stage = "starting"
    job.started_at = timezone.now()
    job.save(update_fields=["status", "current_stage", "started_at", "updated_at"])

    job.match.status = Match.Status.PROCESSING
    job.match.save(update_fields=["status", "updated_at"])

    try:
        if not job.video or not job.video.video_file:
            raise ValueError("No video file attached to this analysis job.")

        cfg = job.config or {}
        rel_out = f"processed_videos/annotated/{job.id}.mp4"
        abs_out = Path(settings.MEDIA_ROOT) / rel_out
        live_preview = Path(settings.MEDIA_ROOT) / "processed_videos" / "live_previews" / f"{job.id}.jpg"

        def on_progress(stage: str, pct: float, processed: int, total: int, live_summary=None) -> None:
            job.current_stage = stage
            job.progress = round(pct, 1)
            job.frames_processed = processed
            job.total_frames = total
            fields = ["current_stage", "progress", "frames_processed", "total_frames", "updated_at"]
            if live_summary is not None:
                job.summary = live_summary
                fields.append("summary")
            job.save(update_fields=fields)

        summary = run_cv_pipeline(
            input_video_path=Path(job.video.video_file.path),
            output_video_path=abs_out,
            frame_stride=int(cfg.get("frame_stride", 1)),
            conf_threshold=float(cfg.get("confidenceThreshold", cfg.get("conf", 0.25))),
            show_pitch_boundary=bool(cfg.get("show_pitch_boundary", cfg.get("pitchSegmentation", False))),
            show_ball_trajectory=bool(cfg.get("show_ball_trajectory", cfg.get("ballTracking", True))),
            live_preview_path=live_preview,
            progress_callback=on_progress,
        )

        job.annotated_video.name = rel_out
        job.summary = summary
        job.status = AnalysisJob.Status.COMPLETED
        job.current_stage = "completed"
        job.progress = 100.0
        job.completed_at = timezone.now()
        job.save()

        job.match.status = Match.Status.COMPLETED
        job.match.players_detected = summary.get("unique_players", 0)
        job.match.save(update_fields=["status", "players_detected", "updated_at"])

        job.video.processing_status = MatchVideo.ProcessingStatus.COMPLETED
        job.video.save(update_fields=["processing_status", "updated_at"])

    except Exception as exc:
        job.status = AnalysisJob.Status.FAILED
        job.current_stage = "failed"
        job.error_message = str(exc)
        job.completed_at = timezone.now()
        job.save()

        job.match.status = Match.Status.FAILED
        job.match.save(update_fields=["status", "updated_at"])
        if job.video:
            job.video.processing_status = MatchVideo.ProcessingStatus.FAILED
            job.video.error_message = str(exc)
            job.video.save(update_fields=["processing_status", "error_message", "updated_at"])


class ModelsHealthView(APIView):
    def get(self, request):
        return Response(get_models_health())


class AnalysisJobListView(APIView):
    def get(self, request):
        jobs = AnalysisJob.objects.all()
        return Response(AnalysisJobSerializer(jobs, many=True, context={"request": request}).data)


class AnalysisJobDetailView(APIView):
    def get(self, request, job_id):
        job = get_object_or_404(AnalysisJob, id=job_id)
        return Response(AnalysisJobSerializer(job, context={"request": request}).data)


class AnalysisJobProcessView(APIView):
    def post(self, request, job_id):
        job = get_object_or_404(AnalysisJob, id=job_id)
        if job.status in {AnalysisJob.Status.PROCESSING, AnalysisJob.Status.QUEUED}:
            return Response(
                {"error": "Analysis job is already running."},
                status=status.HTTP_409_CONFLICT,
            )
        job.status = AnalysisJob.Status.QUEUED
        job.current_stage = "queued"
        job.error_message = ""
        job.save(update_fields=["status", "current_stage", "error_message", "updated_at"])
        thread = threading.Thread(target=_execute_job_in_background, args=(str(job.id),), daemon=True)
        thread.start()
        return Response(
            AnalysisJobSerializer(job, context={"request": request}).data,
            status=status.HTTP_202_ACCEPTED,
        )


class AnalysisUploadView(APIView):
    """Matches frontend/src/api/analysis.ts POST /api/analysis/upload/ contract."""

    parser_classes = [MultiPartParser, FormParser, JSONParser]

    def post(self, request):
        video_file = request.FILES.get("video")
        match_id = request.data.get("match_id")
        raw_config = request.data.get("config", "{}")

        if not video_file:
            return Response({"error": "No video file provided."}, status=status.HTTP_400_BAD_REQUEST)

        # No pre-matches required: if match_id is omitted or non-UUID, auto-create a Match record for this upload.
        match = None
        if match_id:
            try:
                parsed_id = uuid.UUID(str(match_id))
                match = Match.objects.filter(id=parsed_id).first()
            except (ValueError, TypeError):
                match = None

        if match is None:
            home, _ = Team.objects.get_or_create(
                name="Team A", defaults={"short_name": "TMA", "primary_color": "#28A0FF"}
            )
            away, _ = Team.objects.get_or_create(
                name="Team B", defaults={"short_name": "TMB", "primary_color": "#F54B3C"}
            )
            match = Match.objects.create(
                title=Path(video_file.name).stem,
                competition="Video Analysis",
                venue="Local Upload",
                match_date=timezone.now(),
                home_team=home,
                away_team=away,
                video_filename=video_file.name,
            )
        try:
            config = json.loads(raw_config) if isinstance(raw_config, str) else dict(raw_config)
        except Exception:
            config = {}

        match_video = MatchVideo.objects.create(
            match=match,
            video_file=video_file,
            original_filename=video_file.name,
            file_size=video_file.size,
            processing_status=MatchVideo.ProcessingStatus.QUEUED,
        )
        job = AnalysisJob.objects.create(
            match=match,
            video=match_video,
            status=AnalysisJob.Status.QUEUED,
            current_stage="queued",
            config=config,
        )

        # Auto-start real CV processing in background
        thread = threading.Thread(target=_execute_job_in_background, args=(str(job.id),), daemon=True)
        thread.start()

        return Response(
            AnalysisJobSerializer(job, context={"request": request}).data,
            status=status.HTTP_201_CREATED,
        )
