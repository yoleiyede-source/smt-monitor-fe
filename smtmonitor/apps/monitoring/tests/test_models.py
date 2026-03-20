"""
Tests for monitoring app models.
"""
import pytest
from django.utils import timezone
from apps.monitoring.models import (
    MonitoringService, Keyword, Mention, Alert
)
from datetime import timedelta


@pytest.mark.django_db
class TestMonitoringServiceModel:
    """Test MonitoringService model."""
    
    def test_create_monitoring_service(self, user):
        """Test creating a monitoring service."""
        service = MonitoringService.objects.create(
            user=user,
            name='Test Service',
            description='Test description',
            status='active',
            monitoring_mode='automated',
            budget_type='pay-as-you-use',
            budget_amount=1000.00,
            start_date=timezone.now()
        )
        
        assert service.name == 'Test Service'
        assert service.user == user
        assert service.status == 'active'
        assert service.budget_amount == 1000.00
    
    def test_budget_percentage_calculation(self, monitoring_service):
        """Test budget percentage calculation."""
        monitoring_service.budget_amount = 1000.00
        monitoring_service.spent = 500.00
        monitoring_service.save()
        
        assert monitoring_service.budget_percentage == 50.0
    
    def test_sentiment_distribution(self, monitoring_service):
        """Test sentiment distribution calculation."""
        monitoring_service.positive_sentiment = 70
        monitoring_service.neutral_sentiment = 20
        monitoring_service.negative_sentiment = 10
        monitoring_service.save()
        
        distribution = monitoring_service.sentiment_distribution
        
        assert distribution['positive'] == 70.0
        assert distribution['neutral'] == 20.0
        assert distribution['negative'] == 10.0
    
    def test_service_str(self, monitoring_service):
        """Test service string representation."""
        expected = f"{monitoring_service.name} - {monitoring_service.user.email}"
        assert str(monitoring_service) == expected
    
    def test_soft_delete(self, monitoring_service):
        """Test soft delete functionality."""
        monitoring_service.soft_delete()
        
        assert monitoring_service.is_deleted
        assert monitoring_service.deleted_at is not None


@pytest.mark.django_db
class TestKeywordModel:
    """Test Keyword model."""
    
    def test_create_keyword(self, monitoring_service):
        """Test creating a keyword."""
        keyword = Keyword.objects.create(
            service=monitoring_service,
            keyword='test keyword'
        )
        
        assert keyword.service == monitoring_service
        assert keyword.keyword == 'test keyword'
        assert keyword.is_active
    
    def test_keyword_str(self, monitoring_service):
        """Test keyword string representation."""
        keyword = Keyword.objects.create(
            service=monitoring_service,
            keyword='test'
        )
        
        expected = f"test - {monitoring_service.name}"
        assert str(keyword) == expected
    
    def test_unique_keyword_per_service(self, monitoring_service):
        """Test that keywords are unique per service."""
        Keyword.objects.create(
            service=monitoring_service,
            keyword='unique'
        )
        
        with pytest.raises(Exception):
            Keyword.objects.create(
                service=monitoring_service,
                keyword='unique'
            )


@pytest.mark.django_db
class TestMentionModel:
    """Test Mention model."""
    
    def test_create_mention(self, monitoring_service):
        """Test creating a mention."""
        mention = Mention.objects.create(
            service=monitoring_service,
            title='Test Mention',
            content='Test content',
            author='Test Author',
            source='twitter',
            source_url='https://twitter.com/test',
            sentiment='positive',
            sentiment_score=0.8,
            published_at=timezone.now()
        )
        
        assert mention.service == monitoring_service
        assert mention.title == 'Test Mention'
        assert mention.sentiment == 'positive'
        assert not mention.is_read
    
    def test_mention_str(self, monitoring_service):
        """Test mention string representation."""
        now = timezone.now()
        mention = Mention.objects.create(
            service=monitoring_service,
            content='Test',
            source='twitter',
            source_url='https://test.com',
            sentiment='positive',
            published_at=now
        )
        
        assert monitoring_service.name in str(mention)
        assert 'twitter' in str(mention)


@pytest.mark.django_db
class TestAlertModel:
    """Test Alert model."""
    
    def test_create_alert(self, user, monitoring_service):
        """Test creating an alert."""
        alert = Alert.objects.create(
            service=monitoring_service,
            user=user,
            alert_type='budget',
            priority='high',
            title='Budget Alert',
            message='Budget threshold reached'
        )
        
        assert alert.user == user
        assert alert.service == monitoring_service
        assert alert.priority == 'high'
        assert not alert.is_read
    
    def test_alert_str(self, user, monitoring_service):
        """Test alert string representation."""
        alert = Alert.objects.create(
            service=monitoring_service,
            user=user,
            alert_type='budget',
            title='Test Alert',
            message='Test message'
        )
        
        expected = f"Test Alert - {user.email}"
        assert str(alert) == expected
