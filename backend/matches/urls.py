
from django.urls import path

from .views import (
    MatchDetailView,
    MatchListCreateView,
    MatchVideoListCreateView,
)

urlpatterns = [
    path("", MatchListCreateView.as_view(), name="match-list-create"),
    path(
        "<uuid:match_id>/",
        MatchDetailView.as_view(),
        name="match-detail",
    ),
    path(
        "<uuid:match_id>/videos/",
        MatchVideoListCreateView.as_view(),
        name="match-video-list-create",
    ),
]
