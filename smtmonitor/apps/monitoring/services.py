"""
Business logic services for monitoring app.
"""
from django.utils import timezone
from django.db.models import Count, Avg, Sum
from .models import MonitoringService, Mention, Alert, Keyword
from apps.core.exceptions import BudgetExceededException


class MonitoringServiceService:
    """Service class for monitoring service business logic."""
    
    @staticmethod
    def create_service(user, data):
        """Create a new monitoring service."""
        keywords = data.pop('keywords', [])
        
        service = MonitoringService.objects.create(
            user=user,
            **data
        )
        
        # Create keywords
        for keyword_text in keywords:
            Keyword.objects.create(
                service=service,
                keyword=keyword_text
            )
        
        return service
    
    @staticmethod
    def check_budget(service, amount):
        """Check if service has enough budget."""
        if service.budget_type == 'pay-as-you-use':
            new_spent = service.spent + amount
            if new_spent > service.budget_amount:
                raise BudgetExceededException(
                    f'Budget exceeded. Current: {service.spent}, '
                    f'Limit: {service.budget_amount}'
                )
    
    @staticmethod
    def update_service_spent(service, amount):
        """Update service spent amount."""
        MonitoringServiceService.check_budget(service, amount)
        service.spent += amount
        service.save()
        
        # Check if budget threshold reached (80%)
        if service.budget_percentage >= 80:
            AlertService.create_budget_alert(service)
    
    @staticmethod
    def get_service_statistics(service):
        """Get detailed statistics for a service."""
        mentions = service.mentions.all()
        
        stats = {
            'total_mentions': mentions.count(),
            'sentiment_breakdown': {
                'positive': mentions.filter(sentiment='positive').count(),
                'neutral': mentions.filter(sentiment='neutral').count(),
                'negative': mentions.filter(sentiment='negative').count(),
            },
            'source_breakdown': mentions.values('source').annotate(
                count=Count('id')
            ),
            'daily_mentions': mentions.extra(
                select={'day': 'DATE(published_at)'}
            ).values('day').annotate(count=Count('id')),
            'avg_sentiment_score': mentions.aggregate(
                avg=Avg('sentiment_score')
            )['avg'] or 0,
            'avg_engagement': mentions.aggregate(
                avg=Avg('engagement_count')
            )['avg'] or 0,
        }
        
        return stats


class MentionService:
    """Service class for mention business logic."""
    
    @staticmethod
    def create_mention(service, mention_data):
        """Create a new mention and update service statistics."""
        mention = Mention.objects.create(
            service=service,
            **mention_data
        )
        
        # Update service statistics
        service.mentions_count += 1
        
        if mention.sentiment == 'positive':
            service.positive_sentiment += 1
        elif mention.sentiment == 'neutral':
            service.neutral_sentiment += 1
        else:
            service.negative_sentiment += 1
        
        service.save()
        
        # Check if alert should be created
        MentionService.check_mention_alerts(service, mention)
        
        return mention
    
    @staticmethod
    def check_mention_alerts(service, mention):
        """Check if mention should trigger alerts."""
        # Check for negative sentiment spike
        if mention.sentiment == 'negative' and mention.sentiment_score < -0.7:
            AlertService.create_sentiment_alert(service, mention)
        
        # Check mention threshold
        user = service.user
        if service.mentions_count % user.alert_threshold == 0:
            AlertService.create_mention_threshold_alert(service)


class AlertService:
    """Service class for alert business logic."""
    
    @staticmethod
    def create_alert(user, service, alert_type, priority, title, message):
        """Create a new alert."""
        return Alert.objects.create(
            user=user,
            service=service,
            alert_type=alert_type,
            priority=priority,
            title=title,
            message=message
        )
    
    @staticmethod
    def create_budget_alert(service):
        """Create budget threshold alert."""
        return AlertService.create_alert(
            user=service.user,
            service=service,
            alert_type='budget',
            priority='high',
            title='Budget Threshold Reached',
            message=f'Service "{service.name}" has used {service.budget_percentage:.1f}% of its budget.'
        )
    
    @staticmethod
    def create_sentiment_alert(service, mention):
        """Create negative sentiment alert."""
        return AlertService.create_alert(
            user=service.user,
            service=service,
            alert_type='sentiment',
            priority='high',
            title='Negative Sentiment Detected',
            message=f'High negative sentiment detected in mention from {mention.source}.'
        )
    
    @staticmethod
    def create_mention_threshold_alert(service):
        """Create mention threshold alert."""
        return AlertService.create_alert(
            user=service.user,
            service=service,
            alert_type='mention',
            priority='medium',
            title='Mention Threshold Reached',
            message=f'Service "{service.name}" has reached {service.mentions_count} mentions.'
        )
    
    @staticmethod
    def mark_alert_read(alert):
        """Mark alert as read."""
        alert.is_read = True
        alert.read_at = timezone.now()
        alert.save()
        return alert
    
    @staticmethod
    def get_unread_count(user):
        """Get count of unread alerts for user."""
        return Alert.objects.filter(user=user, is_read=False).count()


class SentimentAnalysisService:
    """Service for sentiment analysis."""
    
    @staticmethod
    def analyze_text(text):
        """
        Analyze sentiment of text.
        This is a placeholder - integrate with actual sentiment analysis API.
        """
        # TODO: Integrate with actual sentiment analysis service
        # (e.g., Google Natural Language API, AWS Comprehend, etc.)
        
        # Placeholder logic
        text_lower = text.lower()
        
        positive_words = ['good', 'great', 'excellent', 'amazing', 'love', 'best']
        negative_words = ['bad', 'terrible', 'worst', 'hate', 'awful', 'poor']
        
        positive_count = sum(1 for word in positive_words if word in text_lower)
        negative_count = sum(1 for word in negative_words if word in text_lower)
        
        if positive_count > negative_count:
            return {
                'sentiment': 'positive',
                'score': 0.5 + (positive_count * 0.1)
            }
        elif negative_count > positive_count:
            return {
                'sentiment': 'negative',
                'score': -0.5 - (negative_count * 0.1)
            }
        else:
            return {
                'sentiment': 'neutral',
                'score': 0.0
            }
