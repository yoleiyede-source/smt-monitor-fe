"""
URL routing for reports app.
"""
from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import ReportViewSet, ScheduledReportViewSet, ExportRequestViewSet

router = DefaultRouter()
router.register(r'reports', ReportViewSet, basename='report')
router.register(r'scheduled', ScheduledReportViewSet, basename='scheduled-report')
router.register(r'exports', ExportRequestViewSet, basename='export')

urlpatterns = [
    path('', include(router.urls)),
]
