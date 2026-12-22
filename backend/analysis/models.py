"""Database models for FootballVision-AI video analysis jobs."""
from __future__ import annotations

import uuid

from django.db import models

from matches.models import Match, MatchVideo


class AnalysisJob(models.Model):
    """Represents a real CV analysis run connected to an existing Match & MatchVideo."""

    class Status(models.TextChoices):
        PENDING = "pending", "Pending"
        QUEUED = "queued", "Queued"
        PROCESSING = "processing", "Processing"
        ENCODING = "encoding", "Encoding"
        COMPLETED = "completed", "Completed"
        FAILED = "failed", "Failed"

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    match = models.ForeignKey(Match, on_delete=models.CASCADE, related_name="analysis_jobs")
    video = models.ForeignKey(
        MatchVideo,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="analysis_jobs",
    )

    status = models.CharField(
        max_length=24,
        choices=Status.choices,
        default=Status.PENDING,
        db_index=True,
    )
    progress = models.FloatField(default=0.0)
    frames_processed = models.PositiveIntegerField(default=0)
    total_frames = models.PositiveIntegerField(default=0)
    current_stage = models.CharField(max_length=64, blank=True, default="pending")

    config = models.JSONField(default=dict, blank=True)
    summary = models.JSONField(default=dict, blank=True)
    annotated_video = models.FileField(
        upload_to="processed_videos/annotated/%Y/%m/%d/",
        null=True,
        blank=True,
    )
    error_message = models.TextField(blank=True, default="")

    started_at = models.DateTimeField(null=True, blank=True)
    completed_at = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self) -> str:
        return f"AnalysisJob {self.id} ({self.status})"
