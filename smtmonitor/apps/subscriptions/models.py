"""
Subscription and billing models.
"""
from django.db import models
from django.contrib.auth import get_user_model
from apps.core.mixins import TimestampMixin

User = get_user_model()


class SubscriptionPlan(TimestampMixin):
    """Subscription plan model."""
    
    PLAN_TYPE_CHOICES = (
        ('starter', 'Starter'),
        ('professional', 'Professional'),
        ('enterprise', 'Enterprise'),
    )
    
    BILLING_PERIOD_CHOICES = (
        ('monthly', 'Monthly'),
        ('annually', 'Annually'),
    )
    
    name = models.CharField(max_length=100)
    plan_type = models.CharField(max_length=20, choices=PLAN_TYPE_CHOICES)
    billing_period = models.CharField(max_length=10, choices=BILLING_PERIOD_CHOICES)
    
    # Pricing
    price = models.DecimalField(max_digits=10, decimal_places=2)
    currency = models.CharField(max_length=3, default='USD')
    
    # Limits
    mentions_limit = models.IntegerField(
        help_text='Maximum mentions per month (0 = unlimited)'
    )
    keywords_limit = models.IntegerField(
        help_text='Maximum keywords per service (0 = unlimited)'
    )
    services_limit = models.IntegerField(
        help_text='Maximum services (0 = unlimited)'
    )
    
    # Features
    advanced_reports = models.BooleanField(default=False)
    api_access = models.BooleanField(default=False)
    priority_support = models.BooleanField(default=False)
    custom_alerts = models.BooleanField(default=False)
    
    is_active = models.BooleanField(default=True)
    description = models.TextField(blank=True)
    
    class Meta:
        db_table = 'subscription_plans'
        verbose_name = 'Subscription Plan'
        verbose_name_plural = 'Subscription Plans'
        ordering = ['price']
    
    def __str__(self):
        return f"{self.name} - ${self.price}/{self.billing_period}"


class Subscription(TimestampMixin):
    """User subscription model."""
    
    STATUS_CHOICES = (
        ('active', 'Active'),
        ('cancelled', 'Cancelled'),
        ('expired', 'Expired'),
        ('past_due', 'Past Due'),
    )
    
    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='subscriptions'
    )
    plan = models.ForeignKey(
        SubscriptionPlan,
        on_delete=models.PROTECT,
        related_name='subscriptions'
    )
    
    status = models.CharField(max_length=10, choices=STATUS_CHOICES, default='active')
    
    # Dates
    start_date = models.DateTimeField(auto_now_add=True)
    end_date = models.DateTimeField(null=True, blank=True)
    next_billing_date = models.DateTimeField()
    cancelled_at = models.DateTimeField(null=True, blank=True)
    
    # Payment details
    payment_method = models.CharField(max_length=50, blank=True)
    last_payment_date = models.DateTimeField(null=True, blank=True)
    
    # Auto-renewal
    auto_renew = models.BooleanField(default=True)
    
    class Meta:
        db_table = 'subscriptions'
        verbose_name = 'Subscription'
        verbose_name_plural = 'Subscriptions'
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['user', 'status']),
        ]
    
    def __str__(self):
        return f"{self.user.email} - {self.plan.name}"


class Transaction(TimestampMixin):
    """Transaction history model."""
    
    TRANSACTION_TYPE_CHOICES = (
        ('payment', 'Payment'),
        ('refund', 'Refund'),
        ('credit', 'Credit'),
    )
    
    STATUS_CHOICES = (
        ('pending', 'Pending'),
        ('completed', 'Completed'),
        ('failed', 'Failed'),
        ('refunded', 'Refunded'),
    )
    
    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='transactions'
    )
    subscription = models.ForeignKey(
        Subscription,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='transactions'
    )
    
    transaction_type = models.CharField(max_length=10, choices=TRANSACTION_TYPE_CHOICES)
    status = models.CharField(max_length=10, choices=STATUS_CHOICES, default='pending')
    
    amount = models.DecimalField(max_digits=10, decimal_places=2)
    currency = models.CharField(max_length=3, default='USD')
    
    description = models.TextField(blank=True)
    payment_method = models.CharField(max_length=50, blank=True)
    transaction_id = models.CharField(max_length=255, unique=True)
    
    # Metadata
    metadata = models.JSONField(default=dict, blank=True)
    
    class Meta:
        db_table = 'transactions'
        verbose_name = 'Transaction'
        verbose_name_plural = 'Transactions'
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['user', 'status']),
            models.Index(fields=['transaction_id']),
        ]
    
    def __str__(self):
        return f"{self.user.email} - {self.amount} {self.currency} - {self.status}"


class UsageRecord(TimestampMixin):
    """Track usage for pay-as-you-use billing."""
    
    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='usage_records'
    )
    service = models.ForeignKey(
        'monitoring.MonitoringService',
        on_delete=models.CASCADE,
        related_name='usage_records'
    )
    
    # Usage details
    mentions_count = models.IntegerField(default=0)
    cost_per_mention = models.DecimalField(max_digits=6, decimal_places=4)
    total_cost = models.DecimalField(max_digits=10, decimal_places=2)
    
    # Billing period
    period_start = models.DateTimeField()
    period_end = models.DateTimeField()
    
    # Invoice
    is_invoiced = models.BooleanField(default=False)
    invoiced_at = models.DateTimeField(null=True, blank=True)
    
    class Meta:
        db_table = 'usage_records'
        verbose_name = 'Usage Record'
        verbose_name_plural = 'Usage Records'
        ordering = ['-created_at']
    
    def __str__(self):
        return f"{self.user.email} - {self.service.name} - ${self.total_cost}"
