
import uuid

from django.db import models


class Team(models.Model):
    name = models.CharField(max_length=150, unique=True)
    short_name = models.CharField(max_length=20)
    primary_color = models.CharField(max_length=20, default="#2563eb")
    formation = models.CharField(max_length=20, default="4-3-3")

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["name"]

    def __str__(self):
        return self.name


class Match(models.Model):

    class Status(models.TextChoices):
        PENDING = "pending", "Pending"
        QUEUED = "queued", "Queued"
        PROCESSING = "processing", "Processing"
        COMPLETED = "completed", "Completed"
        FAILED = "failed", "Failed"

    id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False,
    )

    title = models.CharField(max_length=200)
    competition = models.CharField(max_length=150)
    venue = models.CharField(max_length=200)

    match_date = models.DateTimeField()
    duration_minutes = models.PositiveSmallIntegerField(default=90)

    home_team = models.ForeignKey(
        Team,
        on_delete=models.PROTECT,
        related_name="home_matches",
    )

    away_team = models.ForeignKey(
        Team,
        on_delete=models.PROTECT,
        related_name="away_matches",
    )

    home_score = models.PositiveSmallIntegerField(default=0)
    away_score = models.PositiveSmallIntegerField(default=0)

    status = models.CharField(
        max_length=20,
        choices=Status.choices,
        default=Status.PENDING,
    )

    video_filename = models.CharField(max_length=255, blank=True)

    players_detected = models.PositiveIntegerField(
        null=True,
        blank=True,
    )

    possession_home = models.FloatField(null=True, blank=True)
    possession_away = models.FloatField(null=True, blank=True)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-match_date"]

    def __str__(self):
        return f"{self.home_team.short_name} vs {self.away_team.short_name}"


class MatchVideo(models.Model):

    class ProcessingStatus(models.TextChoices):
        UPLOADED = "uploaded", "Uploaded"
        QUEUED = "queued", "Queued"
        PROCESSING = "processing", "Processing"
        COMPLETED = "completed", "Completed"
        FAILED = "failed", "Failed"

    id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False,
    )

    match = models.ForeignKey(
        Match,
        on_delete=models.CASCADE,
        related_name="videos",
    )

    video_file = models.FileField(
        upload_to="match_videos/%Y/%m/%d/",
    )

    original_filename = models.CharField(max_length=255)
    file_size = models.PositiveBigIntegerField(default=0)

    duration_seconds = models.FloatField(null=True, blank=True)
    fps = models.FloatField(null=True, blank=True)
    width = models.PositiveIntegerField(null=True, blank=True)
    height = models.PositiveIntegerField(null=True, blank=True)

    processing_status = models.CharField(
        max_length=20,
        choices=ProcessingStatus.choices,
        default=ProcessingStatus.UPLOADED,
    )

    error_message = models.TextField(blank=True)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.original_filename} - {self.match}"
