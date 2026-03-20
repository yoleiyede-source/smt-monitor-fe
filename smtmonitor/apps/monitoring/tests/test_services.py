"""
Test services for monitoring app.
"""
import pytest
from apps.monitoring.services import (
    MonitoringServiceService, MentionService,
    AlertService, SentimentAnalysisService
)
from apps.monitoring.models import Alert, Mention
from apps.core.exceptions import BudgetExceededException


@pytest.mark.django_db
class TestMonitoringServiceService:
    """Test monitoring service business logic."""
    
    def test_check_budget_within_limit(self, monitoring_service):
        """Test budget check when within limit."""
        monitoring_service.budget_type = 'pay-as-you-use'
        monitoring_service.budget_amount = 1000.00
        monitoring_service.spent = 500.00
        monitoring_service.save()
        
        # Should not raise exception
        MonitoringServiceService.check_budget(monitoring_service, 400.00)
    
    def test_check_budget_exceeds_limit(self, monitoring_service):
        """Test budget check when exceeding limit."""
        monitoring_service.budget_type = 'pay-as-you-use'
        monitoring_service.budget_amount = 1000.00
        monitoring_service.spent = 900.00
        monitoring_service.save()
        
        with pytest.raises(BudgetExceededException):
            MonitoringServiceService.check_budget(monitoring_service, 200.00)
    
    def test_update_service_spent(self, monitoring_service):
        """Test updating service spent amount."""
        initial_spent = monitoring_service.spent
        amount = 50.00
        
        MonitoringServiceService.update_service_spent(monitoring_service, amount)
        
        monitoring_service.refresh_from_db()
        assert monitoring_service.spent == initial_spent + amount
    
    def test_get_service_statistics(self, monitoring_service):
        """Test getting service statistics."""
        from conftest import MentionFactory
        
        # Create some mentions
        MentionFactory.create_batch(5, service=monitoring_service, sentiment='positive')
        MentionFactory.create_batch(3, service=monitoring_service, sentiment='negative')
        
        stats = MonitoringServiceService.get_service_statistics(monitoring_service)
        
        assert stats['total_mentions'] == 8
        assert stats['sentiment_breakdown']['positive'] == 5
        assert stats['sentiment_breakdown']['negative'] == 3


@pytest.mark.django_db
class TestMentionService:
    """Test mention business logic."""
    
    def test_create_mention_updates_stats(self, monitoring_service):
        """Test that creating mention updates service stats."""
        initial_count = monitoring_service.mentions_count
        initial_positive = monitoring_service.positive_sentiment
        
        mention_data = {
            'title': 'Test Mention',
            'content': 'Test content',
            'author': 'Test Author',
            'source': 'twitter',
            'source_url': 'https://twitter.com/test',
            'sentiment': 'positive',
            'sentiment_score': 0.8,
            'published_at': timezone.now()
        }
        
        from django.utils import timezone
        MentionService.create_mention(monitoring_service, mention_data)
        
        monitoring_service.refresh_from_db()
        assert monitoring_service.mentions_count == initial_count + 1
        assert monitoring_service.positive_sentiment == initial_positive + 1


@pytest.mark.django_db
class TestAlertService:
    """Test alert business logic."""
    
    def test_create_alert(self, user, monitoring_service):
        """Test creating an alert."""
        alert = AlertService.create_alert(
            user=user,
            service=monitoring_service,
            alert_type='budget',
            priority='high',
            title='Test Alert',
            message='Test message'
        )
        
        assert alert.user == user
        assert alert.service == monitoring_service
        assert alert.alert_type == 'budget'
    
    def test_create_budget_alert(self, monitoring_service):
        """Test creating budget alert."""
        monitoring_service.budget_amount = 1000.00
        monitoring_service.spent = 850.00
        monitoring_service.save()
        
        alert = AlertService.create_budget_alert(monitoring_service)
        
        assert alert.alert_type == 'budget'
        assert alert.priority == 'high'
        assert 'Budget Threshold' in alert.title
    
    def test_mark_alert_read(self, user, monitoring_service):
        """Test marking alert as read."""
        alert = Alert.objects.create(
            user=user,
            service=monitoring_service,
            alert_type='budget',
            title='Test',
            message='Test',
            is_read=False
        )
        
        AlertService.mark_alert_read(alert)
        
        assert alert.is_read
        assert alert.read_at is not None
    
    def test_get_unread_count(self, user, monitoring_service):
        """Test getting unread alert count."""
        Alert.objects.create(
            user=user,
            service=monitoring_service,
            alert_type='budget',
            title='Unread 1',
            message='Test',
            is_read=False
        )
        Alert.objects.create(
            user=user,
            service=monitoring_service,
            alert_type='budget',
            title='Unread 2',
            message='Test',
            is_read=False
        )
        Alert.objects.create(
            user=user,
            service=monitoring_service,
            alert_type='budget',
            title='Read',
            message='Test',
            is_read=True
        )
        
        count = AlertService.get_unread_count(user)
        assert count == 2


@pytest.mark.django_db
class TestSentimentAnalysisService:
    """Test sentiment analysis service."""
    
    def test_analyze_positive_text(self):
        """Test analyzing positive text."""
        text = "This is great and excellent product! I love it!"
        result = SentimentAnalysisService.analyze_text(text)
        
        assert result['sentiment'] == 'positive'
        assert result['score'] > 0
    
    def test_analyze_negative_text(self):
        """Test analyzing negative text."""
        text = "This is terrible and awful. I hate it!"
        result = SentimentAnalysisService.analyze_text(text)
        
        assert result['sentiment'] == 'negative'
        assert result['score'] < 0
    
    def test_analyze_neutral_text(self):
        """Test analyzing neutral text."""
        text = "This is a product."
        result = SentimentAnalysisService.analyze_text(text)
        
        assert result['sentiment'] == 'neutral'
        assert result['score'] == 0.0
