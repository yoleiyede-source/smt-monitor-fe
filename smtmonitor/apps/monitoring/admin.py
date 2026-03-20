"""
Admin configuration for monitoring app.
"""
from django.contrib import admin
from .models import MonitoringService, Keyword, Mention, Alert


class KeywordInline(admin.TabularInline):
    """Inline admin for keywords."""
    model = Keyword
    extra = 1


@admin.register(MonitoringService)
class MonitoringServiceAdmin(admin.ModelAdmin):
    """Admin for monitoring services."""
    
    list_display = [
        'name', 'user', 'client', 'status', 'monitoring_mode',
        'budget_type', 'budget_amount', 'spent', 'mentions_count',
        'created_at'
    ]
    list_filter = ['status', 'monitoring_mode', 'budget_type', 'created_at']
    search_fields = ['name', 'user__email', 'client__name', 'description']
    readonly_fields = [
        'spent', 'mentions_count', 'positive_sentiment',
        'neutral_sentiment', 'negative_sentiment', 'created_at', 'updated_at'
    ]
    inlines = [KeywordInline]
    
    fieldsets = (
        ('Basic Information', {
            'fields': ('user', 'client', 'name', 'description', 'status')
        }),
        ('Monitoring Configuration', {
            'fields': ('monitoring_mode', 'start_date', 'end_date', 'duration')
        }),
        ('Budget & Billing', {
            'fields': ('budget_type', 'budget_amount', 'spent', 'subscription_plan')
        }),
        ('Statistics', {
            'fields': (
                'mentions_count', 'positive_sentiment',
                'neutral_sentiment', 'negative_sentiment'
            )
        }),
        ('Timestamps', {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )


@admin.register(Keyword)
class KeywordAdmin(admin.ModelAdmin):
    """Admin for keywords."""
    
    list_display = ['keyword', 'service', 'is_active', 'created_at']
    list_filter = ['is_active', 'created_at']
    search_fields = ['keyword', 'service__name']


@admin.register(Mention)
class MentionAdmin(admin.ModelAdmin):
    """Admin for mentions."""
    
    list_display = [
        'title', 'service', 'source', 'sentiment',
        'published_at', 'is_read', 'is_starred'
    ]
    list_filter = ['source', 'sentiment', 'is_read', 'is_starred', 'published_at']
    search_fields = ['title', 'content', 'author', 'service__name']
    readonly_fields = ['created_at']
    
    fieldsets = (
        ('Basic Information', {
            'fields': ('service', 'title', 'content', 'author')
        }),
        ('Source', {
            'fields': ('source', 'source_url', 'published_at')
        }),
        ('Analysis', {
            'fields': ('sentiment', 'sentiment_score', 'relevance_score')
        }),
        ('Engagement', {
            'fields': ('engagement_count', 'reach_count')
        }),
        ('Flags', {
            'fields': ('is_read', 'is_starred')
        }),
    )


@admin.register(Alert)
class AlertAdmin(admin.ModelAdmin):
    """Admin for alerts."""
    
    list_display = [
        'title', 'user', 'service', 'alert_type',
        'priority', 'is_read', 'created_at'
    ]
    list_filter = ['alert_type', 'priority', 'is_read', 'created_at']
    search_fields = ['title', 'message', 'user__email', 'service__name']
    readonly_fields = ['created_at', 'read_at']
