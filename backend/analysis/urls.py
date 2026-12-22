"""URL routes for FootballVision-AI analysis endpoints (/api/analysis/*)."""
from django.urls import path

from .views import (
    AnalysisJobDetailView,
    AnalysisJobListView,
    AnalysisJobProcessView,
    AnalysisUploadView,
    ModelsHealthView,
)

urlpatterns = [
    path("models/health/", ModelsHealthView.as_view(), name="analysis-models-health"),
    path("upload/", AnalysisUploadView.as_view(), name="analysis-upload"),
    path("jobs/", AnalysisJobListView.as_view(), name="analysis-jobs-list"),
    path("jobs/<uuid:job_id>/", AnalysisJobDetailView.as_view(), name="analysis-job-detail"),
    path("jobs/<uuid:job_id>/process/", AnalysisJobProcessView.as_view(), name="analysis-job-process"),
]
