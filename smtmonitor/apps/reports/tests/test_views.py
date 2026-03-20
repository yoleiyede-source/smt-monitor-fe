"""
Tests for reports app views.
"""
import pytest
from django.urls import reverse
from django.utils import timezone
from rest_framework import status
from datetime import timedelta
from apps.reports.models import Report, ScheduledReport, ExportRequest
from unittest.mock import patch


@pytest.mark.django_db
class TestReportViewSet:
    """Test report generation endpoints."""
    
    def test_list_reports(self, authenticated_client, user, monitoring_service):
        """Test listing reports."""
        now = timezone.now()
        
        Report.objects.create(
            user=user,
            service=monitoring_service,
            title='Report 1',
            report_type='service',
            date_from=now,
            date_to=now
        )
        Report.objects.create(
            user=user,
            service=monitoring_service,
            title='Report 2',
            report_type='sentiment',
            date_from=now,
            date_to=now
        )
        
        url = reverse('report-list')
        response = authenticated_client.get(url)
        
        assert response.status_code == status.HTTP_200_OK
        assert response.data['count'] == 2
    
    @patch('apps.reports.views.generate_report.delay')
    def test_create_report(self, mock_task, authenticated_client, monitoring_service):
        """Test creating a report."""
        now = timezone.now()
        
        url = reverse('report-list')
        data = {
            'service': monitoring_service.id,
            'title': 'New Report',
            'report_type': 'service',
            'format': 'pdf',
            'date_from': (now - timedelta(days=30)).isoformat(),
            'date_to': now.isoformat()
        }
        
        response = authenticated_client.post(url, data, format='json')
        
        assert response.status_code == status.HTTP_201_CREATED
        assert response.data['title'] == 'New Report'
        
        # Verify async task was triggered
        assert mock_task.called
    
    def test_retrieve_report(self, authenticated_client, user, monitoring_service):
        """Test retrieving a specific report."""
        report = Report.objects.create(
            user=user,
            service=monitoring_service,
            title='Test Report',
            report_type='service',
            date_from=timezone.now(),
            date_to=timezone.now()
        )
        
        url = reverse('report-detail', kwargs={'pk': report.id})
        response = authenticated_client.get(url)
        
        assert response.status_code == status.HTTP_200_OK
        assert response.data['id'] == report.id
    
    @patch('apps.reports.views.generate_report.delay')
    def test_regenerate_report(self, mock_task, authenticated_client, user, monitoring_service):
        """Test regenerating a report."""
        report = Report.objects.create(
            user=user,
            service=monitoring_service,
            title='Old Report',
            report_type='service',
            status='completed',
            date_from=timezone.now(),
            date_to=timezone.now()
        )
        
        url = reverse('report-regenerate', kwargs={'pk': report.id})
        response = authenticated_client.post(url)
        
        assert response.status_code == status.HTTP_200_OK
        
        report.refresh_from_db()
        assert report.status == 'pending'
        assert mock_task.called
    
    def test_filter_by_type(self, authenticated_client, user, monitoring_service):
        """Test filtering reports by type."""
        now = timezone.now()
        
        Report.objects.create(
            user=user,
            service=monitoring_service,
            title='Service Report',
            report_type='service',
            date_from=now,
            date_to=now
        )
        Report.objects.create(
            user=user,
            service=monitoring_service,
            title='Sentiment Report',
            report_type='sentiment',
            date_from=now,
            date_to=now
        )
        
        url = reverse('report-list') + '?report_type=service'
        response = authenticated_client.get(url)
        
        assert response.status_code == status.HTTP_200_OK
        assert response.data['count'] == 1


@pytest.mark.django_db
class TestScheduledReportViewSet:
    """Test scheduled report endpoints."""
    
    def test_list_scheduled_reports(self, authenticated_client, user, monitoring_service):
        """Test listing scheduled reports."""
        ScheduledReport.objects.create(
            user=user,
            service=monitoring_service,
            name='Daily Report',
            report_type='service',
            frequency='daily',
            next_run=timezone.now()
        )
        
        url = reverse('scheduled-report-list')
        response = authenticated_client.get(url)
        
        assert response.status_code == status.HTTP_200_OK
        assert response.data['count'] == 1
    
    def test_create_scheduled_report(self, authenticated_client, monitoring_service):
        """Test creating a scheduled report."""
        url = reverse('scheduled-report-list')
        data = {
            'service': monitoring_service.id,
            'name': 'Weekly Summary',
            'report_type': 'service',
            'format': 'pdf',
            'frequency': 'weekly',
            'next_run': (timezone.now() + timedelta(weeks=1)).isoformat(),
            'send_email': True,
            'email_recipients': ['user@example.com']
        }
        
        response = authenticated_client.post(url, data, format='json')
        
        assert response.status_code == status.HTTP_201_CREATED
        assert response.data['name'] == 'Weekly Summary'
    
    def test_toggle_active(self, authenticated_client, user, monitoring_service):
        """Test toggling scheduled report active status."""
        scheduled = ScheduledReport.objects.create(
            user=user,
            service=monitoring_service,
            name='Test Report',
            report_type='service',
            frequency='daily',
            next_run=timezone.now(),
            is_active=True
        )
        
        url = reverse('scheduled-report-toggle-active', kwargs={'pk': scheduled.id})
        response = authenticated_client.post(url)
        
        assert response.status_code == status.HTTP_200_OK
        assert response.data['is_active'] is False
        
        scheduled.refresh_from_db()
        assert not scheduled.is_active
    
    def test_filter_by_frequency(self, authenticated_client, user, monitoring_service):
        """Test filtering by frequency."""
        ScheduledReport.objects.create(
            user=user,
            service=monitoring_service,
            name='Daily',
            report_type='service',
            frequency='daily',
            next_run=timezone.now()
        )
        ScheduledReport.objects.create(
            user=user,
            service=monitoring_service,
            name='Weekly',
            report_type='service',
            frequency='weekly',
            next_run=timezone.now()
        )
        
        url = reverse('scheduled-report-list') + '?frequency=daily'
        response = authenticated_client.get(url)
        
        assert response.status_code == status.HTTP_200_OK
        assert response.data['count'] == 1


@pytest.mark.django_db
class TestExportRequestViewSet:
    """Test data export endpoints."""
    
    def test_list_exports(self, authenticated_client, user, monitoring_service):
        """Test listing export requests."""
        now = timezone.now()
        
        ExportRequest.objects.create(
            user=user,
            service=monitoring_service,
            export_type='mentions',
            date_from=now,
            date_to=now
        )
        
        url = reverse('export-list')
        response = authenticated_client.get(url)
        
        assert response.status_code == status.HTTP_200_OK
        assert response.data['count'] == 1
    
    @patch('apps.reports.views.process_export.delay')
    def test_create_export(self, mock_task, authenticated_client, monitoring_service):
        """Test creating an export request."""
        now = timezone.now()
        
        url = reverse('export-list')
        data = {
            'service': monitoring_service.id,
            'export_type': 'mentions',
            'date_from': (now - timedelta(days=7)).isoformat(),
            'date_to': now.isoformat(),
            'filters': {'sentiment': 'positive'}
        }
        
        response = authenticated_client.post(url, data, format='json')
        
        assert response.status_code == status.HTTP_201_CREATED
        assert response.data['export_type'] == 'mentions'
        
        # Verify async task was triggered
        assert mock_task.called
    
    def test_download_export_not_completed(self, authenticated_client, user, monitoring_service):
        """Test downloading export that's not completed."""
        export = ExportRequest.objects.create(
            user=user,
            service=monitoring_service,
            export_type='mentions',
            status='pending',
            date_from=timezone.now(),
            date_to=timezone.now()
        )
        
        url = reverse('export-download', kwargs={'pk': export.id})
        response = authenticated_client.get(url)
        
        assert response.status_code == status.HTTP_400_BAD_REQUEST
    
    def test_filter_by_export_type(self, authenticated_client, user, monitoring_service):
        """Test filtering exports by type."""
        now = timezone.now()
        
        ExportRequest.objects.create(
            user=user,
            service=monitoring_service,
            export_type='mentions',
            date_from=now,
            date_to=now
        )
        ExportRequest.objects.create(
            user=user,
            service=monitoring_service,
            export_type='analytics',
            date_from=now,
            date_to=now
        )
        
        url = reverse('export-list') + '?export_type=mentions'
        response = authenticated_client.get(url)
        
        assert response.status_code == status.HTTP_200_OK
        assert response.data['count'] == 1
