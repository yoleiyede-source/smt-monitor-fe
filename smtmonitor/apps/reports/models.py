"""
Reports and analytics models.
"""
from django.db import models
from django.contrib.auth import get_user_model
from apps.core.mixins import TimestampMixin

User = get_user_model()


class Report(TimestampMixin):
    """Generated reports model."""
    
    REPORT_TYPE_CHOICES = (
        ('service', 'Service Report'),
        ('sentiment', 'Sentiment Analysis'),
        ('competitor', 'Competitor Analysis'),
        ('custom', 'Custom Report'),
    )
    
    FORMAT_CHOICES = (
        ('pdf', 'PDF'),
        ('csv', 'CSV'),
        ('json', 'JSON'),
    )
    
    STATUS_CHOICES = (
        ('pending', 'Pending'),
        ('processing', 'Processing'),
        ('completed', 'Completed'),
        ('failed', 'Failed'),
    )
    
    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='reports'
    )
    service = models.ForeignKey(
        'monitoring.MonitoringService',
        on_delete=models.CASCADE,
        related_name='reports'
    )
    
    title = models.CharField(max_length=255)
    report_type = models.CharField(max_length=20, choices=REPORT_TYPE_CHOICES)
    format = models.CharField(max_length=10, choices=FORMAT_CHOICES, default='pdf')
    status = models.CharField(max_length=15, choices=STATUS_CHOICES, default='pending')
    
    # Report configuration
    date_from = models.DateTimeField()
    date_to = models.DateTimeField()
    
    # File
    file = models.FileField(upload_to='reports/', null=True, blank=True)
    
    # Metadata
    parameters = models.JSONField(default=dict, blank=True)
    error_message = models.TextField(blank=True)
    
    class Meta:
        db_table = 'reports'
        verbose_name = 'Report'
        verbose_name_plural = 'Reports'
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['user', 'status']),
            models.Index(fields=['service', 'report_type']),
        ]
    
    def __str__(self):
        return f"{self.title} - {self.user.email}"


class ScheduledReport(TimestampMixin):
    """Scheduled report generation."""
    
    FREQUENCY_CHOICES = (
        ('daily', 'Daily'),
        ('weekly', 'Weekly'),
        ('monthly', 'Monthly'),
    )
    
    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='scheduled_reports'
    )
    service = models.ForeignKey(
        'monitoring.MonitoringService',
        on_delete=models.CASCADE,
        related_name='scheduled_reports'
    )
    
    name = models.CharField(max_length=255)
    report_type = models.CharField(max_length=20, choices=Report.REPORT_TYPE_CHOICES)
    format = models.CharField(max_length=10, choices=Report.FORMAT_CHOICES, default='pdf')
    frequency = models.CharField(max_length=10, choices=FREQUENCY_CHOICES)
    
    is_active = models.BooleanField(default=True)
    last_run = models.DateTimeField(null=True, blank=True)
    next_run = models.DateTimeField()
    
    # Email settings
    send_email = models.BooleanField(default=True)
    email_recipients = models.JSONField(
        default=list,
        help_text='List of email addresses to send report to'
    )
    
    class Meta:
        db_table = 'scheduled_reports'
        verbose_name = 'Scheduled Report'
        verbose_name_plural = 'Scheduled Reports'
        ordering = ['-created_at']
    
    def __str__(self):
        return f"{self.name} - {self.frequency}"


class ExportRequest(TimestampMixin):
    """Data export requests."""
    
    EXPORT_TYPE_CHOICES = (
        ('mentions', 'Mentions'),
        ('analytics', 'Analytics'),
        ('full', 'Full Data'),
    )
    
    STATUS_CHOICES = (
        ('pending', 'Pending'),
        ('processing', 'Processing'),
        ('completed', 'Completed'),
        ('failed', 'Failed'),
    )
    
    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='export_requests'
    )
    service = models.ForeignKey(
        'monitoring.MonitoringService',
        on_delete=models.CASCADE,
        related_name='export_requests'
    )
    
    export_type = models.CharField(max_length=20, choices=EXPORT_TYPE_CHOICES)
    status = models.CharField(max_length=15, choices=STATUS_CHOICES, default='pending')
    
    # Date range
    date_from = models.DateTimeField()
    date_to = models.DateTimeField()
    
    # File
    file = models.FileField(upload_to='exports/', null=True, blank=True)
    
    # Metadata
    filters = models.JSONField(default=dict, blank=True)
    error_message = models.TextField(blank=True)
    
    class Meta:
        db_table = 'export_requests'
        verbose_name = 'Export Request'
        verbose_name_plural = 'Export Requests'
        ordering = ['-created_at']
    
    def __str__(self):
        return f"{self.export_type} - {self.user.email} - {self.status}"
