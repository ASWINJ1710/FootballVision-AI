
from django.contrib import admin

from .models import Match, Team


@admin.register(Team)
class TeamAdmin(admin.ModelAdmin):
    list_display = ("name", "short_name", "formation", "primary_color")
    search_fields = ("name", "short_name")


@admin.register(Match)
class MatchAdmin(admin.ModelAdmin):
    list_display = (
        "title",
        "home_team",
        "away_team",
        "competition",
        "match_date",
        "status",
    )
    list_filter = ("status", "competition", "match_date")
    search_fields = ("title", "home_team__name", "away_team__name")
    date_hierarchy = "match_date"
