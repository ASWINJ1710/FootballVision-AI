
from django.http import JsonResponse
from django.utils import timezone


def health_check(request):
    return JsonResponse({
        "success": True,
        "project": "FootballVision-AI",
        "service": "Football Intelligence API",
        "status": "healthy",
        "version": "1.0.0",
        "message": "FootballVision-AI backend is running successfully.",
        "timestamp": timezone.now().isoformat(),
    })
