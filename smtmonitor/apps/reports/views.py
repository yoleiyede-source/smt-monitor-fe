"""
Views for reports app.
"""
from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from django_filters.rest_framework import DjangoFilterBackend
from apps.core.pagination import StandardResultsSetPagination
from .models import Report, ScheduledReport, ExportRequest
from .serializers import (
    ReportSerializer, ScheduledReportSerializer,
    ExportRequestSerializer
)
from .tasks import generate_report, process_export


class ReportViewSet(viewsets.ModelViewSet):
    """
    ViewSet for reports.
    """
    serializer_class = ReportSerializer
    permission_classes = [IsAuthenticated]
    pagination_class = StandardResultsSetPagination
    filter_backends = [DjangoFilterBackend]
    filterset_fields = ['service', 'report_type', 'status']
    
    def get_queryset(self):
        """Get reports for current user."""
        return Report.objects.filter(user=self.request.user)
    
    def perform_create(self, serializer):
        """Create and generate report."""
        report = serializer.save(user=self.request.user)
        
        # Trigger async task to generate report
        generate_report.delay(report.id)
    
    @action(detail=True, methods=['post'])
    def regenerate(self, request, pk=None):
        """Regenerate a report."""
        report = self.get_object()
        report.status = 'pending'
        report.error_message = ''
        report.save()
        
        # Trigger async task
        generate_report.delay(report.id)
        
        return Response({'status': 'Report regeneration started'})


class ScheduledReportViewSet(viewsets.ModelViewSet):
    """
    ViewSet for scheduled reports.
    """
    serializer_class = ScheduledReportSerializer
    permission_classes = [IsAuthenticated]
    pagination_class = StandardResultsSetPagination
    filter_backends = [DjangoFilterBackend]
    filterset_fields = ['service', 'frequency', 'is_active']
    
    def get_queryset(self):
        """Get scheduled reports for current user."""
        return ScheduledReport.objects.filter(user=self.request.user)
    
    def perform_create(self, serializer):
        """Create scheduled report."""
        serializer.save(user=self.request.user)
    
    @action(detail=True, methods=['post'])
    def toggle_active(self, request, pk=None):
        """Toggle active status of scheduled report."""
        scheduled_report = self.get_object()
        scheduled_report.is_active = not scheduled_report.is_active
        scheduled_report.save()
        
        return Response({
            'is_active': scheduled_report.is_active,
            'status': 'activated' if scheduled_report.is_active else 'deactivated'
        })


class ExportRequestViewSet(viewsets.ModelViewSet):
    """
    ViewSet for data exports.
    """
    serializer_class = ExportRequestSerializer
    permission_classes = [IsAuthenticated]
    pagination_class = StandardResultsSetPagination
    filter_backends = [DjangoFilterBackend]
    filterset_fields = ['service', 'export_type', 'status']
    
    def get_queryset(self):
        """Get export requests for current user."""
        return ExportRequest.objects.filter(user=self.request.user)
    
    def perform_create(self, serializer):
        """Create and process export request."""
        export_request = serializer.save(user=self.request.user)
        
        # Trigger async task to process export
        process_export.delay(export_request.id)
    
    @action(detail=True, methods=['get'])
    def download(self, request, pk=None):
        """Download exported file."""
        export_request = self.get_object()
        
        if export_request.status != 'completed':
            return Response(
                {'error': 'Export is not completed yet'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        if not export_request.file:
            return Response(
                {'error': 'No file available'},
                status=status.HTTP_404_NOT_FOUND
            )
        
        return Response({
            'download_url': request.build_absolute_uri(export_request.file.url)
        })
