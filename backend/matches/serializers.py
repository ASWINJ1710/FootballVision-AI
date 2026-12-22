
from pathlib import Path

from rest_framework import serializers

from .models import Match, MatchVideo, Team


class TeamInputSerializer(serializers.Serializer):
    name = serializers.CharField(max_length=150)
    shortName = serializers.CharField(max_length=20, required=False)
    primaryColor = serializers.CharField(max_length=20, required=False)
    formation = serializers.CharField(max_length=20, required=False)
    score = serializers.IntegerField(min_value=0, required=False, default=0)


class MatchCreateSerializer(serializers.Serializer):
    title = serializers.CharField(max_length=200)
    competition = serializers.CharField(max_length=150)
    venue = serializers.CharField(max_length=200)
    matchDate = serializers.DateTimeField()
    durationMinutes = serializers.IntegerField(
        min_value=1, max_value=300, required=False, default=90
    )
    homeTeam = TeamInputSerializer()
    awayTeam = TeamInputSerializer()

    def validate(self, attrs):
        home = attrs["homeTeam"]["name"].strip()
        away = attrs["awayTeam"]["name"].strip()

        if not home or not away:
            raise serializers.ValidationError(
                "Both team names are required."
            )

        if home.casefold() == away.casefold():
            raise serializers.ValidationError(
                "Home and away teams must be different."
            )

        return attrs

    def create(self, validated_data):
        home_data = validated_data.pop("homeTeam")
        away_data = validated_data.pop("awayTeam")

        home_score = home_data.pop("score", 0)
        away_score = away_data.pop("score", 0)

        def get_or_create_team(team_data):
            name = team_data["name"].strip()

            team, _ = Team.objects.get_or_create(
                name=name,
                defaults={
                    "short_name": team_data.get(
                        "shortName", name[:3].upper()
                    ),
                    "primary_color": team_data.get(
                        "primaryColor", "#2563eb"
                    ),
                    "formation": team_data.get("formation", "4-3-3"),
                },
            )
            return team

        home_team = get_or_create_team(home_data)
        away_team = get_or_create_team(away_data)

        return Match.objects.create(
            title=validated_data["title"],
            competition=validated_data["competition"],
            venue=validated_data["venue"],
            match_date=validated_data["matchDate"],
            duration_minutes=validated_data["durationMinutes"],
            home_team=home_team,
            away_team=away_team,
            home_score=home_score,
            away_score=away_score,
        )


class MatchSerializer(serializers.ModelSerializer):
    homeTeam = serializers.SerializerMethodField()
    awayTeam = serializers.SerializerMethodField()

    matchDate = serializers.DateTimeField(source="match_date")
    durationMinutes = serializers.IntegerField(source="duration_minutes")

    videoFilename = serializers.CharField(
        source="video_filename", read_only=True
    )
    playersDetected = serializers.IntegerField(
        source="players_detected", read_only=True
    )
    possessionHome = serializers.FloatField(
        source="possession_home", read_only=True
    )
    possessionAway = serializers.FloatField(
        source="possession_away", read_only=True
    )

    source = serializers.SerializerMethodField()

    class Meta:
        model = Match
        fields = [
            "id",
            "title",
            "competition",
            "venue",
            "matchDate",
            "durationMinutes",
            "homeTeam",
            "awayTeam",
            "status",
            "videoFilename",
            "playersDetected",
            "possessionHome",
            "possessionAway",
            "source",
        ]
        read_only_fields = fields

    def get_homeTeam(self, obj):
        return {
            "name": obj.home_team.name,
            "shortName": obj.home_team.short_name,
            "primaryColor": obj.home_team.primary_color,
            "formation": obj.home_team.formation,
            "score": obj.home_score,
        }

    def get_awayTeam(self, obj):
        return {
            "name": obj.away_team.name,
            "shortName": obj.away_team.short_name,
            "primaryColor": obj.away_team.primary_color,
            "formation": obj.away_team.formation,
            "score": obj.away_score,
        }

    def get_source(self, obj):
        return "live"


class MatchVideoUploadSerializer(serializers.Serializer):
    video_file = serializers.FileField()

    MAX_FILE_SIZE = 2 * 1024 * 1024 * 1024

    ALLOWED_EXTENSIONS = {
        ".mp4",
        ".mov",
        ".avi",
        ".mkv",
        ".webm",
    }

    def validate_video_file(self, value):
        extension = Path(value.name).suffix.lower()

        if extension not in self.ALLOWED_EXTENSIONS:
            raise serializers.ValidationError(
                "Unsupported video format. Allowed formats: "
                "MP4, MOV, AVI, MKV and WebM."
            )

        if value.size > self.MAX_FILE_SIZE:
            raise serializers.ValidationError(
                "Video size cannot exceed 500 MB."
            )

        if value.size == 0:
            raise serializers.ValidationError(
                "The uploaded video is empty."
            )

        return value


class MatchVideoSerializer(serializers.ModelSerializer):
    videoUrl = serializers.SerializerMethodField()

    class Meta:
        model = MatchVideo
        fields = [
            "id",
            "match",
            "original_filename",
            "file_size",
            "duration_seconds",
            "fps",
            "width",
            "height",
            "processing_status",
            "error_message",
            "videoUrl",
            "created_at",
        ]
        read_only_fields = fields

    def get_videoUrl(self, obj):
        if not obj.video_file:
            return None

        request = self.context.get("request")
        url = obj.video_file.url

        if request:
            return request.build_absolute_uri(url)

        return url
