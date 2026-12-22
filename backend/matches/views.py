
from django.db import transaction
from django.shortcuts import get_object_or_404

from rest_framework import status
from rest_framework.parsers import FormParser, MultiPartParser
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import Match, MatchVideo
from .serializers import (
    MatchCreateSerializer,
    MatchSerializer,
    MatchVideoSerializer,
    MatchVideoUploadSerializer,
)
from .video_utils import extract_video_metadata


class MatchListCreateView(APIView):

    def get(self, request):
        matches = Match.objects.select_related(
            "home_team", "away_team"
        ).all()

        serializer = MatchSerializer(matches, many=True)
        return Response(serializer.data)

    @transaction.atomic
    def post(self, request):
        serializer = MatchCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        match = serializer.save()

        return Response(
            MatchSerializer(match).data,
            status=status.HTTP_201_CREATED,
        )


class MatchDetailView(APIView):

    def get(self, request, match_id):
        match = get_object_or_404(
            Match.objects.select_related("home_team", "away_team"),
            id=match_id,
        )
        return Response(MatchSerializer(match).data)

    @transaction.atomic
    def patch(self, request, match_id):
        match = get_object_or_404(
            Match.objects.select_related("home_team", "away_team"),
            id=match_id,
        )

        data = request.data

        allowed_fields = {
            "title": "title",
            "competition": "competition",
            "venue": "venue",
            "matchDate": "match_date",
            "durationMinutes": "duration_minutes",
        }

        for api_field, model_field in allowed_fields.items():
            if api_field in data:
                setattr(match, model_field, data[api_field])

        for team_key, score_field in (
            ("homeTeam", "home_score"),
            ("awayTeam", "away_score"),
        ):
            if team_key in data:
                team_data = data[team_key]

                if not isinstance(team_data, dict):
                    return Response(
                        {"error": f"{team_key} must be an object."},
                        status=status.HTTP_400_BAD_REQUEST,
                    )

                if "score" in team_data:
                    score = team_data["score"]

                    if (
                        isinstance(score, bool)
                        or not isinstance(score, int)
                        or score < 0
                    ):
                        return Response(
                            {
                                "error": (
                                    "Score must be a non-negative integer."
                                )
                            },
                            status=status.HTTP_400_BAD_REQUEST,
                        )

                    setattr(match, score_field, score)

        match.full_clean()
        match.save()

        return Response(MatchSerializer(match).data)


class MatchVideoListCreateView(APIView):

    parser_classes = [MultiPartParser, FormParser]

    def get(self, request, match_id):
        match = get_object_or_404(Match, id=match_id)

        videos = MatchVideo.objects.filter(match=match)

        serializer = MatchVideoSerializer(
            videos,
            many=True,
            context={"request": request},
        )

        return Response(serializer.data)

    @transaction.atomic
    def post(self, request, match_id):
        match = get_object_or_404(Match, id=match_id)

        upload_serializer = MatchVideoUploadSerializer(
            data=request.data
        )
        upload_serializer.is_valid(raise_exception=True)

        video_file = upload_serializer.validated_data["video_file"]

        video = MatchVideo.objects.create(
            match=match,
            video_file=video_file,
            original_filename=video_file.name,
            file_size=video_file.size,
            processing_status=MatchVideo.ProcessingStatus.UPLOADED,
        )

        match.video_filename = video.original_filename
        match.save(update_fields=["video_filename", "updated_at"])

        # Automatically extract metadata after upload.
        try:
            metadata = extract_video_metadata(video.video_file.path)

            video.duration_seconds = metadata["duration_seconds"]
            video.fps = metadata["fps"]
            video.width = metadata["width"]
            video.height = metadata["height"]
            video.error_message = ""

            video.save(
                update_fields=[
                    "duration_seconds",
                    "fps",
                    "width",
                    "height",
                    "error_message",
                    "updated_at",
                ]
            )

        except Exception as exc:
            # Preserve the uploaded video if metadata extraction fails.
            video.error_message = (
                f"Metadata extraction failed: {str(exc)}"
            )
            video.save(
                update_fields=["error_message", "updated_at"]
            )

        response_serializer = MatchVideoSerializer(
            video,
            context={"request": request},
        )

        return Response(
            response_serializer.data,
            status=status.HTTP_201_CREATED,
        )
