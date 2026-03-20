"""
Serializers for subscriptions app.
"""
from rest_framework import serializers
from .models import SubscriptionPlan, Subscription, Transaction, UsageRecord


class SubscriptionPlanSerializer(serializers.ModelSerializer):
    """Serializer for subscription plans."""
    
    class Meta:
        model = SubscriptionPlan
        fields = [
            'id', 'name', 'plan_type', 'billing_period', 'price', 'currency',
            'mentions_limit', 'keywords_limit', 'services_limit',
            'advanced_reports', 'api_access', 'priority_support',
            'custom_alerts', 'description', 'is_active'
        ]
        read_only_fields = ['id']


class SubscriptionSerializer(serializers.ModelSerializer):
    """Serializer for subscriptions."""
    
    plan_details = SubscriptionPlanSerializer(source='plan', read_only=True)
    
    class Meta:
        model = Subscription
        fields = [
            'id', 'user', 'plan', 'plan_details', 'status',
            'start_date', 'end_date', 'next_billing_date',
            'cancelled_at', 'payment_method', 'last_payment_date',
            'auto_renew', 'created_at'
        ]
        read_only_fields = [
            'id', 'user', 'start_date', 'created_at',
            'last_payment_date', 'cancelled_at'
        ]


class TransactionSerializer(serializers.ModelSerializer):
    """Serializer for transactions."""
    
    class Meta:
        model = Transaction
        fields = [
            'id', 'user', 'subscription', 'transaction_type',
            'status', 'amount', 'currency', 'description',
            'payment_method', 'transaction_id', 'metadata',
            'created_at'
        ]
        read_only_fields = ['id', 'user', 'created_at']


class UsageRecordSerializer(serializers.ModelSerializer):
    """Serializer for usage records."""
    
    service_name = serializers.CharField(source='service.name', read_only=True)
    
    class Meta:
        model = UsageRecord
        fields = [
            'id', 'user', 'service', 'service_name',
            'mentions_count', 'cost_per_mention', 'total_cost',
            'period_start', 'period_end', 'is_invoiced',
            'invoiced_at', 'created_at'
        ]
        read_only_fields = ['id', 'user', 'created_at']
