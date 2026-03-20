"""
Serializers for reports app.
"""
from rest_framework import serializers
from .models import Report, ScheduledReport, ExportRequest


class ReportSerializer(serializers.ModelSerializer):
    """Serializer for reports."""
    
    service_name = serializers.CharField(source='service.name', read_only=True)
    
    class Meta:
        model = Report
        fields = [
            'id', 'user', 'service', 'service_name', 'title',
            'report_type', 'format', 'status', 'date_from', 'date_to',
            'file', 'parameters', 'error_message', 'created_at'
        ]
        read_only_fields = ['id', 'user', 'status', 'file', 'error_message', 'created_at']


class ScheduledReportSerializer(serializers.ModelSerializer):
    """Serializer for scheduled reports."""
    
    service_name = serializers.CharField(source='service.name', read_only=True)
    
    class Meta:
        model = ScheduledReport
        fields = [
            'id', 'user', 'service', 'service_name', 'name',
            'report_type', 'format', 'frequency', 'is_active',
            'last_run', 'next_run', 'send_email', 'email_recipients',
            'created_at'
        ]
        read_only_fields = ['id', 'user', 'last_run', 'created_at']


class ExportRequestSerializer(serializers.ModelSerializer):
    """Serializer for export requests."""
    
    service_name = serializers.CharField(source='service.name', read_only=True)
    
    class Meta:
        model = ExportRequest
        fields = [
            'id', 'user', 'service', 'service_name', 'export_type',
            'status', 'date_from', 'date_to', 'file', 'filters',
            'error_message', 'created_at'
        ]
        read_only_fields = ['id', 'user', 'status', 'file', 'error_message', 'created_at']
