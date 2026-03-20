"""
Tests for monitoring app views.
"""
import pytest
from django.urls import reverse
from rest_framework import status
from apps.monitoring.models import MonitoringService, Mention, Alert, Keyword
from django.utils import timezone
from conftest import MonitoringServiceFactory, MentionFactory


@pytest.mark.django_db
class TestMonitoringServiceViewSet:
    """Test monitoring service endpoints."""
    
    def test_list_services(self, authenticated_client, user):
        """Test listing monitoring services."""
        # Create services
        MonitoringServiceFactory.create_batch(3, user=user)
        
        url = reverse('service-list')
        response = authenticated_client.get(url)
        
        assert response.status_code == status.HTTP_200_OK
        assert response.data['count'] == 3
    
    def test_create_service(self, authenticated_client):
        """Test creating a monitoring service."""
        url = reverse('service-list')
        data = {
            'name': 'New Service',
            'description': 'Test description',
            'status': 'active',
            'monitoring_mode': 'automated',
            'budget_type': 'pay-as-you-use',
            'budget_amount': 1000.00,
            'start_date': timezone.now().isoformat(),
            'keyword_list': ['keyword1', 'keyword2']
        }
        
        response = authenticated_client.post(url, data, format='json')
        
        assert response.status_code == status.HTTP_201_CREATED
        assert response.data['name'] == 'New Service'
        
        # Check keywords were created
        service = MonitoringService.objects.get(id=response.data['id'])
        assert service.keywords.count() == 2
    
    def test_retrieve_service(self, authenticated_client, monitoring_service):
        """Test retrieving a specific service."""
        url = reverse('service-detail', kwargs={'pk': monitoring_service.id})
        response = authenticated_client.get(url)
        
        assert response.status_code == status.HTTP_200_OK
        assert response.data['id'] == monitoring_service.id
        assert response.data['name'] == monitoring_service.name
    
    def test_update_service(self, authenticated_client, monitoring_service):
        """Test updating a service."""
        url = reverse('service-detail', kwargs={'pk': monitoring_service.id})
        data = {
            'name': 'Updated Service',
            'budget_amount': 2000.00
        }
        
        response = authenticated_client.patch(url, data, format='json')
        
        assert response.status_code == status.HTTP_200_OK
        assert response.data['name'] == 'Updated Service'
        
        monitoring_service.refresh_from_db()
        assert monitoring_service.name == 'Updated Service'
    
    def test_pause_service(self, authenticated_client, monitoring_service):
        """Test pausing a service."""
        url = reverse('service-pause', kwargs={'pk': monitoring_service.id})
        response = authenticated_client.post(url)
        
        assert response.status_code == status.HTTP_200_OK
        
        monitoring_service.refresh_from_db()
        assert monitoring_service.status == 'paused'
    
    def test_resume_service(self, authenticated_client, monitoring_service):
        """Test resuming a paused service."""
        monitoring_service.status = 'paused'
        monitoring_service.save()
        
        url = reverse('service-resume', kwargs={'pk': monitoring_service.id})
        response = authenticated_client.post(url)
        
        assert response.status_code == status.HTTP_200_OK
        
        monitoring_service.refresh_from_db()
        assert monitoring_service.status == 'active'
    
    def test_end_service(self, authenticated_client, monitoring_service):
        """Test ending a service."""
        url = reverse('service-end', kwargs={'pk': monitoring_service.id})
        response = authenticated_client.post(url)
        
        assert response.status_code == status.HTTP_200_OK
        
        monitoring_service.refresh_from_db()
        assert monitoring_service.status == 'ended'
    
    def test_filter_by_status(self, authenticated_client, user):
        """Test filtering services by status."""
        MonitoringServiceFactory(user=user, status='active')
        MonitoringServiceFactory(user=user, status='paused')
        MonitoringServiceFactory(user=user, status='ended')
        
        url = reverse('service-list') + '?status=active'
        response = authenticated_client.get(url)
        
        assert response.status_code == status.HTTP_200_OK
        assert response.data['count'] == 1
    
    def test_cannot_access_other_user_service(self, authenticated_client, user):
        """Test that users cannot access other users' services."""
        from conftest import UserFactory
        other_user = UserFactory()
        other_service = MonitoringServiceFactory(user=other_user)
        
        url = reverse('service-detail', kwargs={'pk': other_service.id})
        response = authenticated_client.get(url)
        
        assert response.status_code == status.HTTP_404_NOT_FOUND


@pytest.mark.django_db
class TestMentionViewSet:
    """Test mention endpoints."""
    
    def test_list_mentions(self, authenticated_client, user, monitoring_service):
        """Test listing mentions."""
        MentionFactory.create_batch(5, service=monitoring_service)
        
        url = reverse('mention-list')
        response = authenticated_client.get(url)
        
        assert response.status_code == status.HTTP_200_OK
        assert response.data['count'] == 5
    
    def test_filter_by_sentiment(self, authenticated_client, monitoring_service):
        """Test filtering mentions by sentiment."""
        MentionFactory.create_batch(2, service=monitoring_service, sentiment='positive')
        MentionFactory.create_batch(3, service=monitoring_service, sentiment='negative')
        
        url = reverse('mention-list') + '?sentiment=positive'
        response = authenticated_client.get(url)
        
        assert response.status_code == status.HTTP_200_OK
        assert response.data['count'] == 2
    
    def test_mark_mention_read(self, authenticated_client, monitoring_service):
        """Test marking a mention as read."""
        mention = MentionFactory(service=monitoring_service, is_read=False)
        
        url = reverse('mention-mark-read', kwargs={'pk': mention.id})
        response = authenticated_client.post(url)
        
        assert response.status_code == status.HTTP_200_OK
        
        mention.refresh_from_db()
        assert mention.is_read
    
    def test_toggle_star(self, authenticated_client, monitoring_service):
        """Test toggling star status."""
        mention = MentionFactory(service=monitoring_service, is_starred=False)
        
        url = reverse('mention-toggle-star', kwargs={'pk': mention.id})
        response = authenticated_client.post(url)
        
        assert response.status_code == status.HTTP_200_OK
        assert response.data['is_starred'] is True
        
        mention.refresh_from_db()
        assert mention.is_starred
    
    def test_mark_all_read(self, authenticated_client, monitoring_service):
        """Test marking all mentions as read."""
        MentionFactory.create_batch(3, service=monitoring_service, is_read=False)
        
        url = reverse('mention-mark-all-read')
        response = authenticated_client.post(url, {
            'service_id': monitoring_service.id
        })
        
        assert response.status_code == status.HTTP_200_OK
        assert Mention.objects.filter(
            service=monitoring_service,
            is_read=False
        ).count() == 0


@pytest.mark.django_db
class TestAlertViewSet:
    """Test alert endpoints."""
    
    def test_list_alerts(self, authenticated_client, user, monitoring_service):
        """Test listing alerts."""
        for _ in range(3):
            Alert.objects.create(
                user=user,
                service=monitoring_service,
                alert_type='budget',
                title='Test Alert',
                message='Test message'
            )
        
        url = reverse('alert-list')
        response = authenticated_client.get(url)
        
        assert response.status_code == status.HTTP_200_OK
        assert response.data['count'] == 3
    
    def test_mark_alert_read(self, authenticated_client, user, monitoring_service):
        """Test marking an alert as read."""
        alert = Alert.objects.create(
            user=user,
            service=monitoring_service,
            alert_type='budget',
            title='Test',
            message='Test',
            is_read=False
        )
        
        url = reverse('alert-mark-read', kwargs={'pk': alert.id})
        response = authenticated_client.post(url)
        
        assert response.status_code == status.HTTP_200_OK
        
        alert.refresh_from_db()
        assert alert.is_read
        assert alert.read_at is not None
    
    def test_unread_count(self, authenticated_client, user, monitoring_service):
        """Test getting unread alert count."""
        Alert.objects.create(
            user=user,
            service=monitoring_service,
            alert_type='budget',
            title='Test 1',
            message='Test',
            is_read=False
        )
        Alert.objects.create(
            user=user,
            service=monitoring_service,
            alert_type='budget',
            title='Test 2',
            message='Test',
            is_read=True
        )
        
        url = reverse('alert-unread-count')
        response = authenticated_client.get(url)
        
        assert response.status_code == status.HTTP_200_OK
        assert response.data['unread_count'] == 1


@pytest.mark.django_db
class TestDashboardViewSet:
    """Test dashboard statistics endpoint."""
    
    def test_dashboard_stats(self, authenticated_client, user):
        """Test retrieving dashboard statistics."""
        # Create services with different statuses
        service1 = MonitoringServiceFactory(user=user, status='active')
        service2 = MonitoringServiceFactory(user=user, status='active')
        MonitoringServiceFactory(user=user, status='paused')
        
        # Create mentions
        MentionFactory.create_batch(5, service=service1)
        MentionFactory.create_batch(3, service=service2)
        
        url = reverse('dashboard-list')
        response = authenticated_client.get(url)
        
        assert response.status_code == status.HTTP_200_OK
        assert response.data['active_services'] == 2
        assert 'total_mentions' in response.data
        assert 'total_spent' in response.data
        assert 'avg_sentiment' in response.data
