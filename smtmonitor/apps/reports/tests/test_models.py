"""
Tests for reports app models.
"""
import pytest
from django.utils import timezone
from datetime import timedelta
from apps.reports.models import Report, ScheduledReport, ExportRequest


@pytest.mark.django_db
class TestReportModel:
    """Test Report model."""
    
    def test_create_report(self, user, monitoring_service):
        """Test creating a report."""
        now = timezone.now()
        
        report = Report.objects.create(
            user=user,
            service=monitoring_service,
            title='Monthly Report',
            report_type='service',
            format='pdf',
            status='pending',
            date_from=now - timedelta(days=30),
            date_to=now
        )
        
        assert report.user == user
        assert report.service == monitoring_service
        assert report.title == 'Monthly Report'
        assert report.status == 'pending'
    
    def test_report_str(self, user, monitoring_service):
        """Test report string representation."""
        report = Report.objects.create(
            user=user,
            service=monitoring_service,
            title='Test Report',
            report_type='service',
            date_from=timezone.now(),
            date_to=timezone.now()
        )
        
        expected = f"Test Report - {user.email}"
        assert str(report) == expected
    
    def test_report_status_choices(self, user, monitoring_service):
        """Test different report statuses."""
        now = timezone.now()
        
        pending_report = Report.objects.create(
            user=user,
            service=monitoring_service,
            title='Pending',
            report_type='service',
            status='pending',
            date_from=now,
            date_to=now
        )
        
        completed_report = Report.objects.create(
            user=user,
            service=monitoring_service,
            title='Completed',
            report_type='service',
            status='completed',
            date_from=now,
            date_to=now
        )
        
        assert pending_report.status == 'pending'
        assert completed_report.status == 'completed'


@pytest.mark.django_db
class TestScheduledReportModel:
    """Test ScheduledReport model."""
    
    def test_create_scheduled_report(self, user, monitoring_service):
        """Test creating a scheduled report."""
        now = timezone.now()
        
        scheduled = ScheduledReport.objects.create(
            user=user,
            service=monitoring_service,
            name='Weekly Summary',
            report_type='service',
            format='pdf',
            frequency='weekly',
            is_active=True,
            next_run=now + timedelta(weeks=1),
            send_email=True,
            email_recipients=['user@example.com']
        )
        
        assert scheduled.user == user
        assert scheduled.frequency == 'weekly'
        assert scheduled.is_active
        assert scheduled.send_email
    
    def test_scheduled_report_str(self, user, monitoring_service):
        """Test scheduled report string representation."""
        scheduled = ScheduledReport.objects.create(
            user=user,
            service=monitoring_service,
            name='Daily Report',
            report_type='service',
            frequency='daily',
            next_run=timezone.now()
        )
        
        assert str(scheduled) == 'Daily Report - daily'


@pytest.mark.django_db
class TestExportRequestModel:
    """Test ExportRequest model."""
    
    def test_create_export_request(self, user, monitoring_service):
        """Test creating an export request."""
        now = timezone.now()
        
        export = ExportRequest.objects.create(
            user=user,
            service=monitoring_service,
            export_type='mentions',
            status='pending',
            date_from=now - timedelta(days=7),
            date_to=now
        )
        
        assert export.user == user
        assert export.service == monitoring_service
        assert export.export_type == 'mentions'
        assert export.status == 'pending'
    
    def test_export_request_str(self, user, monitoring_service):
        """Test export request string representation."""
        export = ExportRequest.objects.create(
            user=user,
            service=monitoring_service,
            export_type='analytics',
            status='completed',
            date_from=timezone.now(),
            date_to=timezone.now()
        )
        
        expected = f"analytics - {user.email} - completed"
        assert str(export) == expected
    
    def test_export_with_filters(self, user, monitoring_service):
        """Test export request with custom filters."""
        export = ExportRequest.objects.create(
            user=user,
            service=monitoring_service,
            export_type='mentions',
            status='pending',
            date_from=timezone.now(),
            date_to=timezone.now(),
            filters={'sentiment': 'positive', 'source': 'twitter'}
        )
        
        assert export.filters['sentiment'] == 'positive'
        assert export.filters['source'] == 'twitter'
