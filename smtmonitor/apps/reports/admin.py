"""
Admin configuration for reports app.
"""
from django.contrib import admin
from .models import Report, ScheduledReport, ExportRequest


@admin.register(Report)
class ReportAdmin(admin.ModelAdmin):
    """Admin for reports."""
    
    list_display = [
        'title', 'user', 'service', 'report_type',
        'format', 'status', 'created_at'
    ]
    list_filter = ['report_type', 'format', 'status', 'created_at']
    search_fields = ['title', 'user__email', 'service__name']
    readonly_fields = ['created_at', 'updated_at']
    
    fieldsets = (
        ('Basic Information', {
            'fields': ('user', 'service', 'title', 'report_type', 'format')
        }),
        ('Status', {
            'fields': ('status', 'error_message')
        }),
        ('Date Range', {
            'fields': ('date_from', 'date_to')
        }),
        ('File', {
            'fields': ('file',)
        }),
        ('Configuration', {
            'fields': ('parameters',),
            'classes': ('collapse',)
        }),
        ('Timestamps', {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )


@admin.register(ScheduledReport)
class ScheduledReportAdmin(admin.ModelAdmin):
    """Admin for scheduled reports."""
    
    list_display = [
        'name', 'user', 'service', 'report_type',
        'frequency', 'is_active', 'next_run'
    ]
    list_filter = ['report_type', 'frequency', 'is_active', 'created_at']
    search_fields = ['name', 'user__email', 'service__name']
    readonly_fields = ['last_run', 'created_at', 'updated_at']


@admin.register(ExportRequest)
class ExportRequestAdmin(admin.ModelAdmin):
    """Admin for export requests."""
    
    list_display = [
        'user', 'service', 'export_type',
        'status', 'date_from', 'date_to', 'created_at'
    ]
    list_filter = ['export_type', 'status', 'created_at']
    search_fields = ['user__email', 'service__name']
    readonly_fields = ['created_at', 'updated_at']
