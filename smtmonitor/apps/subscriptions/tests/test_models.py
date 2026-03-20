"""
Tests for subscriptions app models.
"""
import pytest
from django.utils import timezone
from datetime import timedelta
from apps.subscriptions.models import (
    SubscriptionPlan, Subscription, Transaction, UsageRecord
)


@pytest.mark.django_db
class TestSubscriptionPlanModel:
    """Test SubscriptionPlan model."""
    
    def test_create_plan(self):
        """Test creating a subscription plan."""
        plan = SubscriptionPlan.objects.create(
            name='Professional',
            plan_type='professional',
            billing_period='monthly',
            price=299.00,
            mentions_limit=50000,
            keywords_limit=50,
            services_limit=10,
            advanced_reports=True,
            is_active=True
        )
        
        assert plan.name == 'Professional'
        assert plan.price == 299.00
        assert plan.is_active
    
    def test_plan_str(self):
        """Test plan string representation."""
        plan = SubscriptionPlan.objects.create(
            name='Starter',
            plan_type='starter',
            billing_period='monthly',
            price=99.00,
            mentions_limit=10000,
            keywords_limit=10,
            services_limit=5
        )
        
        assert str(plan) == 'Starter - $99.00/monthly'


@pytest.mark.django_db
class TestSubscriptionModel:
    """Test Subscription model."""
    
    def test_create_subscription(self, user, subscription_plan):
        """Test creating a subscription."""
        next_billing = timezone.now() + timedelta(days=30)
        
        subscription = Subscription.objects.create(
            user=user,
            plan=subscription_plan,
            status='active',
            next_billing_date=next_billing,
            auto_renew=True
        )
        
        assert subscription.user == user
        assert subscription.plan == subscription_plan
        assert subscription.status == 'active'
        assert subscription.auto_renew
    
    def test_subscription_str(self, user, subscription_plan):
        """Test subscription string representation."""
        subscription = Subscription.objects.create(
            user=user,
            plan=subscription_plan,
            next_billing_date=timezone.now() + timedelta(days=30)
        )
        
        expected = f"{user.email} - {subscription_plan.name}"
        assert str(subscription) == expected


@pytest.mark.django_db
class TestTransactionModel:
    """Test Transaction model."""
    
    def test_create_transaction(self, user):
        """Test creating a transaction."""
        transaction = Transaction.objects.create(
            user=user,
            transaction_type='payment',
            status='completed',
            amount=299.00,
            currency='USD',
            transaction_id='txn_123456',
            description='Monthly subscription payment'
        )
        
        assert transaction.user == user
        assert transaction.amount == 299.00
        assert transaction.status == 'completed'
    
    def test_transaction_str(self, user):
        """Test transaction string representation."""
        transaction = Transaction.objects.create(
            user=user,
            transaction_type='payment',
            status='completed',
            amount=100.00,
            currency='USD',
            transaction_id='txn_test'
        )
        
        expected = f"{user.email} - 100.00 USD - completed"
        assert str(transaction) == expected


@pytest.mark.django_db
class TestUsageRecordModel:
    """Test UsageRecord model."""
    
    def test_create_usage_record(self, user, monitoring_service):
        """Test creating a usage record."""
        now = timezone.now()
        period_start = now - timedelta(days=7)
        
        usage = UsageRecord.objects.create(
            user=user,
            service=monitoring_service,
            mentions_count=1000,
            cost_per_mention=0.10,
            total_cost=100.00,
            period_start=period_start,
            period_end=now
        )
        
        assert usage.user == user
        assert usage.service == monitoring_service
        assert usage.mentions_count == 1000
        assert usage.total_cost == 100.00
    
    def test_usage_record_str(self, user, monitoring_service):
        """Test usage record string representation."""
        now = timezone.now()
        
        usage = UsageRecord.objects.create(
            user=user,
            service=monitoring_service,
            mentions_count=500,
            cost_per_mention=0.10,
            total_cost=50.00,
            period_start=now - timedelta(days=7),
            period_end=now
        )
        
        expected = f"{user.email} - {monitoring_service.name} - $50.00"
        assert str(usage) == expected
