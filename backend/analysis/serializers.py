"""DRF serializers for analysis jobs."""
from __future__ import annotations

from pathlib import Path

from django.conf import settings
from rest_framework import serializers

from .models import AnalysisJob


class AnalysisJobSerializer(serializers.ModelSerializer):
    annotated_video_url = serializers.SerializerMethodField()
    live_preview_url = serializers.SerializerMethodField()
    video_filename = serializers.SerializerMethodField()
    match_title = serializers.ReadOnlyField(source="match.title")

    class Meta:
        model = AnalysisJob
        fields = [
            "id",
            "match",
            "match_title",
            "video",
            "video_filename",
            "status",
            "progress",
            "frames_processed",
            "total_frames",
            "current_stage",
            "config",
            "summary",
            "annotated_video_url",
            "live_preview_url",
            "error_message",
            "started_at",
            "completed_at",
            "created_at",
            "updated_at",
        ]

    def get_live_preview_url(self, obj: AnalysisJob) -> str | None:
        rel = f"processed_videos/live_previews/{obj.id}.jpg"
        if not (Path(settings.MEDIA_ROOT) / rel).is_file():
            return None
        url = f"{settings.MEDIA_URL}{rel}"
        request = self.context.get("request")
        return request.build_absolute_uri(url) if request else url

    def get_video_filename(self, obj: AnalysisJob) -> str:
        if obj.video and obj.video.original_filename:
            return obj.video.original_filename
        return obj.match.video_filename or obj.match.title

    def get_annotated_video_url(self, obj: AnalysisJob) -> str | None:
        if not obj.annotated_video:
            return None
        request = self.context.get("request")
        if request:
            return request.build_absolute_uri(obj.annotated_video.url)
        return obj.annotated_video.url
