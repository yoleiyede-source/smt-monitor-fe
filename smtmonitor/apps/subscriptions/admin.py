"""
Admin configuration for subscriptions app.
"""
from django.contrib import admin
from .models import SubscriptionPlan, Subscription, Transaction, UsageRecord


@admin.register(SubscriptionPlan)
class SubscriptionPlanAdmin(admin.ModelAdmin):
    """Admin for subscription plans."""
    
    list_display = [
        'name', 'plan_type', 'billing_period', 'price',
        'mentions_limit', 'is_active', 'created_at'
    ]
    list_filter = ['plan_type', 'billing_period', 'is_active', 'created_at']
    search_fields = ['name', 'description']


@admin.register(Subscription)
class SubscriptionAdmin(admin.ModelAdmin):
    """Admin for subscriptions."""
    
    list_display = [
        'user', 'plan', 'status', 'start_date',
        'next_billing_date', 'auto_renew'
    ]
    list_filter = ['status', 'auto_renew', 'created_at']
    search_fields = ['user__email', 'plan__name']
    readonly_fields = ['start_date', 'created_at', 'updated_at']


@admin.register(Transaction)
class TransactionAdmin(admin.ModelAdmin):
    """Admin for transactions."""
    
    list_display = [
        'user', 'transaction_type', 'amount', 'currency',
        'status', 'transaction_id', 'created_at'
    ]
    list_filter = ['transaction_type', 'status', 'created_at']
    search_fields = ['user__email', 'transaction_id', 'description']
    readonly_fields = ['created_at']


@admin.register(UsageRecord)
class UsageRecordAdmin(admin.ModelAdmin):
    """Admin for usage records."""
    
    list_display = [
        'user', 'service', 'mentions_count', 'total_cost',
        'period_start', 'period_end', 'is_invoiced'
    ]
    list_filter = ['is_invoiced', 'created_at']
    search_fields = ['user__email', 'service__name']
    readonly_fields = ['created_at']
