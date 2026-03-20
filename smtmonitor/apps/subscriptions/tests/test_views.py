"""
Tests for subscriptions app views.
"""
import pytest
from django.urls import reverse
from django.utils import timezone
from rest_framework import status
from datetime import timedelta
from apps.subscriptions.models import Subscription, Transaction, UsageRecord
from conftest import SubscriptionPlanFactory


@pytest.mark.django_db
class TestSubscriptionPlanViewSet:
    """Test subscription plan endpoints."""
    
    def test_list_plans(self, api_client):
        """Test listing subscription plans (no auth required)."""
        SubscriptionPlanFactory.create_batch(3, is_active=True)
        SubscriptionPlanFactory(is_active=False)  # Inactive plan
        
        url = reverse('plan-list')
        response = api_client.get(url)
        
        assert response.status_code == status.HTTP_200_OK
        assert len(response.data) == 3  # Only active plans
    
    def test_retrieve_plan(self, api_client, subscription_plan):
        """Test retrieving a specific plan."""
        url = reverse('plan-detail', kwargs={'pk': subscription_plan.id})
        response = api_client.get(url)
        
        assert response.status_code == status.HTTP_200_OK
        assert response.data['id'] == subscription_plan.id
        assert response.data['name'] == subscription_plan.name


@pytest.mark.django_db
class TestSubscriptionViewSet:
    """Test subscription management endpoints."""
    
    def test_list_subscriptions(self, authenticated_client, user, subscription_plan):
        """Test listing user's subscriptions."""
        Subscription.objects.create(
            user=user,
            plan=subscription_plan,
            next_billing_date=timezone.now() + timedelta(days=30)
        )
        
        url = reverse('subscription-list')
        response = authenticated_client.get(url)
        
        assert response.status_code == status.HTTP_200_OK
        assert len(response.data) == 1
    
    def test_create_subscription(self, authenticated_client, subscription_plan):
        """Test creating a subscription."""
        url = reverse('subscription-list')
        next_billing = timezone.now() + timedelta(days=30)
        
        data = {
            'plan': subscription_plan.id,
            'next_billing_date': next_billing.isoformat(),
            'auto_renew': True
        }
        
        response = authenticated_client.post(url, data, format='json')
        
        assert response.status_code == status.HTTP_201_CREATED
        assert response.data['plan'] == subscription_plan.id
        
        # Verify subscription was created
        subscription = Subscription.objects.get(id=response.data['id'])
        assert subscription.status == 'active'
    
    def test_cancel_subscription(self, authenticated_client, user, subscription_plan):
        """Test cancelling a subscription."""
        subscription = Subscription.objects.create(
            user=user,
            plan=subscription_plan,
            status='active',
            next_billing_date=timezone.now() + timedelta(days=30)
        )
        
        url = reverse('subscription-cancel', kwargs={'pk': subscription.id})
        response = authenticated_client.post(url)
        
        assert response.status_code == status.HTTP_200_OK
        
        subscription.refresh_from_db()
        assert subscription.status == 'cancelled'
        assert not subscription.auto_renew
        assert subscription.cancelled_at is not None
    
    def test_reactivate_subscription(self, authenticated_client, user, subscription_plan):
        """Test reactivating a cancelled subscription."""
        subscription = Subscription.objects.create(
            user=user,
            plan=subscription_plan,
            status='cancelled',
            next_billing_date=timezone.now() + timedelta(days=30),
            cancelled_at=timezone.now()
        )
        
        url = reverse('subscription-reactivate', kwargs={'pk': subscription.id})
        response = authenticated_client.post(url)
        
        assert response.status_code == status.HTTP_200_OK
        
        subscription.refresh_from_db()
        assert subscription.status == 'active'
        assert subscription.auto_renew


@pytest.mark.django_db
class TestTransactionViewSet:
    """Test transaction history endpoints."""
    
    def test_list_transactions(self, authenticated_client, user):
        """Test listing user's transactions."""
        Transaction.objects.create(
            user=user,
            transaction_type='payment',
            status='completed',
            amount=299.00,
            transaction_id='txn_001'
        )
        Transaction.objects.create(
            user=user,
            transaction_type='payment',
            status='completed',
            amount=299.00,
            transaction_id='txn_002'
        )
        
        url = reverse('transaction-list')
        response = authenticated_client.get(url)
        
        assert response.status_code == status.HTTP_200_OK
        assert response.data['count'] == 2
    
    def test_filter_by_status(self, authenticated_client, user):
        """Test filtering transactions by status."""
        Transaction.objects.create(
            user=user,
            transaction_type='payment',
            status='completed',
            amount=100.00,
            transaction_id='txn_completed'
        )
        Transaction.objects.create(
            user=user,
            transaction_type='payment',
            status='failed',
            amount=100.00,
            transaction_id='txn_failed'
        )
        
        url = reverse('transaction-list') + '?status=completed'
        response = authenticated_client.get(url)
        
        assert response.status_code == status.HTTP_200_OK
        assert response.data['count'] == 1
    
    def test_cannot_create_transaction(self, authenticated_client):
        """Test that transactions are read-only for users."""
        url = reverse('transaction-list')
        data = {
            'transaction_type': 'payment',
            'amount': 100.00,
            'transaction_id': 'test'
        }
        
        response = authenticated_client.post(url, data, format='json')
        
        assert response.status_code == status.HTTP_405_METHOD_NOT_ALLOWED


@pytest.mark.django_db
class TestUsageRecordViewSet:
    """Test usage record endpoints."""
    
    def test_list_usage_records(self, authenticated_client, user, monitoring_service):
        """Test listing usage records."""
        now = timezone.now()
        period_start = now - timedelta(days=7)
        
        UsageRecord.objects.create(
            user=user,
            service=monitoring_service,
            mentions_count=1000,
            cost_per_mention=0.10,
            total_cost=100.00,
            period_start=period_start,
            period_end=now
        )
        
        url = reverse('usage-list')
        response = authenticated_client.get(url)
        
        assert response.status_code == status.HTTP_200_OK
        assert response.data['count'] == 1
    
    def test_usage_summary(self, authenticated_client, user, monitoring_service):
        """Test getting usage summary."""
        now = timezone.now()
        start_of_month = now.replace(day=1, hour=0, minute=0, second=0, microsecond=0)
        
        UsageRecord.objects.create(
            user=user,
            service=monitoring_service,
            mentions_count=500,
            cost_per_mention=0.10,
            total_cost=50.00,
            period_start=start_of_month,
            period_end=now
        )
        UsageRecord.objects.create(
            user=user,
            service=monitoring_service,
            mentions_count=300,
            cost_per_mention=0.10,
            total_cost=30.00,
            period_start=start_of_month,
            period_end=now
        )
        
        url = reverse('usage-summary')
        response = authenticated_client.get(url)
        
        assert response.status_code == status.HTTP_200_OK
        assert response.data['total_mentions'] == 800
        assert float(response.data['total_cost']) == 80.00
    
    def test_filter_by_service(self, authenticated_client, user):
        """Test filtering usage by service."""
        from conftest import MonitoringServiceFactory
        
        service1 = MonitoringServiceFactory(user=user)
        service2 = MonitoringServiceFactory(user=user)
        
        now = timezone.now()
        
        UsageRecord.objects.create(
            user=user,
            service=service1,
            mentions_count=100,
            cost_per_mention=0.10,
            total_cost=10.00,
            period_start=now - timedelta(days=1),
            period_end=now
        )
        UsageRecord.objects.create(
            user=user,
            service=service2,
            mentions_count=200,
            cost_per_mention=0.10,
            total_cost=20.00,
            period_start=now - timedelta(days=1),
            period_end=now
        )
        
        url = reverse('usage-list') + f'?service={service1.id}'
        response = authenticated_client.get(url)
        
        assert response.status_code == status.HTTP_200_OK
        assert response.data['count'] == 1
