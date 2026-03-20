"""
Monitoring service models.
"""
from django.db import models
from django.contrib.auth import get_user_model
from apps.core.mixins import TimestampMixin, SoftDeleteMixin
from apps.clients.models import Client

User = get_user_model()


class MonitoringService(TimestampMixin, SoftDeleteMixin):
    """Model for monitoring services."""
    
    STATUS_CHOICES = (
        ('active', 'Active'),
        ('paused', 'Paused'),
        ('ended', 'Ended'),
    )
    
    MONITORING_MODE_CHOICES = (
        ('instant', 'Instant Monitor'),
        ('automated', 'Automated Monitoring'),
        ('press-coverage', 'Press Coverage'),
    )
    
    BUDGET_TYPE_CHOICES = (
        ('pay-as-you-use', 'Pay As You Use'),
        ('subscription', 'Subscription'),
    )
    
    # Owner information
    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='monitoring_services'
    )
    client = models.ForeignKey(
        'clients.Client',
        on_delete=models.CASCADE,
        related_name='monitoring_services',
        null=True,
        blank=True,
        help_text='Client for agency users'
    )
    
    # Service details
    name = models.CharField(max_length=255)
    description = models.TextField(blank=True)
    status = models.CharField(max_length=10, choices=STATUS_CHOICES, default='active')
    monitoring_mode = models.CharField(
        max_length=20,
        choices=MONITORING_MODE_CHOICES,
        default='automated'
    )
    
    # Budget and billing
    budget_type = models.CharField(
        max_length=20,
        choices=BUDGET_TYPE_CHOICES,
        default='pay-as-you-use'
    )
    budget_amount = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        default=0.00
    )
    spent = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        default=0.00
    )
    
    # Time configuration
    start_date = models.DateTimeField()
    end_date = models.DateTimeField(null=True, blank=True)
    duration = models.IntegerField(
        help_text='Duration in days',
        null=True,
        blank=True
    )
    
    # Subscription details (if applicable)
    subscription_plan = models.ForeignKey(
        'subscriptions.SubscriptionPlan',
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='monitoring_services'
    )
    
    # Statistics
    mentions_count = models.IntegerField(default=0)
    positive_sentiment = models.IntegerField(default=0)
    neutral_sentiment = models.IntegerField(default=0)
    negative_sentiment = models.IntegerField(default=0)
    
    class Meta:
        db_table = 'monitoring_services'
        verbose_name = 'Monitoring Service'
        verbose_name_plural = 'Monitoring Services'
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['user', 'status']),
            models.Index(fields=['client', 'status']),
        ]
    
    def __str__(self):
        return f"{self.name} - {self.user.email}"
    
    @property
    def budget_percentage(self):
        """Calculate budget usage percentage."""
        if self.budget_amount > 0:
            return (float(self.spent) / float(self.budget_amount)) * 100
        return 0
    
    @property
    def sentiment_distribution(self):
        """Get sentiment distribution."""
        total = self.positive_sentiment + self.neutral_sentiment + self.negative_sentiment
        if total == 0:
            return {'positive': 0, 'neutral': 0, 'negative': 0}
        
        return {
            'positive': round((self.positive_sentiment / total) * 100, 2),
            'neutral': round((self.neutral_sentiment / total) * 100, 2),
            'negative': round((self.negative_sentiment / total) * 100, 2),
        }


class Keyword(TimestampMixin):
    """Keywords to monitor."""
    
    service = models.ForeignKey(
        MonitoringService,
        on_delete=models.CASCADE,
        related_name='keywords'
    )
    keyword = models.CharField(max_length=255)
    is_active = models.BooleanField(default=True)
    
    class Meta:
        db_table = 'keywords'
        unique_together = ['service', 'keyword']
        indexes = [
            models.Index(fields=['service', 'is_active']),
        ]
    
    def __str__(self):
        return f"{self.keyword} - {self.service.name}"


class Mention(TimestampMixin):
    """Individual mentions found during monitoring."""
    
    SENTIMENT_CHOICES = (
        ('positive', 'Positive'),
        ('neutral', 'Neutral'),
        ('negative', 'Negative'),
    )
    
    SOURCE_CHOICES = (
        ('twitter', 'Twitter'),
        ('facebook', 'Facebook'),
        ('instagram', 'Instagram'),
        ('linkedin', 'LinkedIn'),
        ('news', 'News'),
        ('blog', 'Blog'),
        ('forum', 'Forum'),
        ('other', 'Other'),
    )
    
    service = models.ForeignKey(
        MonitoringService,
        on_delete=models.CASCADE,
        related_name='mentions'
    )
    
    # Mention details
    title = models.CharField(max_length=500, blank=True)
    content = models.TextField()
    author = models.CharField(max_length=255, blank=True)
    source = models.CharField(max_length=20, choices=SOURCE_CHOICES)
    source_url = models.URLField(max_length=1000)
    
    # Analysis
    sentiment = models.CharField(max_length=10, choices=SENTIMENT_CHOICES)
    sentiment_score = models.FloatField(
        default=0.0,
        help_text='Sentiment score from -1 to 1'
    )
    relevance_score = models.FloatField(
        default=0.0,
        help_text='Relevance score from 0 to 1'
    )
    
    # Metadata
    published_at = models.DateTimeField()
    engagement_count = models.IntegerField(default=0)
    reach_count = models.IntegerField(default=0)
    
    # Flags
    is_read = models.BooleanField(default=False)
    is_starred = models.BooleanField(default=False)
    
    class Meta:
        db_table = 'mentions'
        verbose_name = 'Mention'
        verbose_name_plural = 'Mentions'
        ordering = ['-published_at']
        indexes = [
            models.Index(fields=['service', 'sentiment']),
            models.Index(fields=['service', 'published_at']),
        ]
    
    def __str__(self):
        return f"{self.service.name} - {self.source} - {self.published_at}"


class Alert(TimestampMixin):
    """Alerts for monitoring services."""
    
    ALERT_TYPE_CHOICES = (
        ('budget', 'Budget Threshold'),
        ('mention', 'High Mentions'),
        ('sentiment', 'Negative Sentiment'),
        ('custom', 'Custom Alert'),
    )
    
    PRIORITY_CHOICES = (
        ('low', 'Low'),
        ('medium', 'Medium'),
        ('high', 'High'),
        ('critical', 'Critical'),
    )
    
    service = models.ForeignKey(
        MonitoringService,
        on_delete=models.CASCADE,
        related_name='alerts'
    )
    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='alerts'
    )
    
    alert_type = models.CharField(max_length=20, choices=ALERT_TYPE_CHOICES)
    priority = models.CharField(max_length=10, choices=PRIORITY_CHOICES, default='medium')
    
    title = models.CharField(max_length=255)
    message = models.TextField()
    
    is_read = models.BooleanField(default=False)
    read_at = models.DateTimeField(null=True, blank=True)
    
    class Meta:
        db_table = 'alerts'
        verbose_name = 'Alert'
        verbose_name_plural = 'Alerts'
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['user', 'is_read']),
            models.Index(fields=['service', 'created_at']),
        ]
    
    def __str__(self):
        return f"{self.title} - {self.user.email}"
