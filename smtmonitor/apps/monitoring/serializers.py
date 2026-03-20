"""
Serializers for monitoring app.
"""
from rest_framework import serializers
from .models import MonitoringService, Keyword, Mention, Alert


class KeywordSerializer(serializers.ModelSerializer):
    """Serializer for keywords."""
    
    class Meta:
        model = Keyword
        fields = ['id', 'keyword', 'is_active', 'created_at']
        read_only_fields = ['id', 'created_at']


class MonitoringServiceSerializer(serializers.ModelSerializer):
    """Serializer for monitoring services."""
    
    keywords = KeywordSerializer(many=True, read_only=True)
    keyword_list = serializers.ListField(
        child=serializers.CharField(),
        write_only=True,
        required=False
    )
    budget_percentage = serializers.ReadOnlyField()
    sentiment_distribution = serializers.ReadOnlyField()
    
    class Meta:
        model = MonitoringService
        fields = [
            'id', 'user', 'client', 'name', 'description', 'status',
            'monitoring_mode', 'budget_type', 'budget_amount', 'spent',
            'start_date', 'end_date', 'duration', 'subscription_plan',
            'mentions_count', 'positive_sentiment', 'neutral_sentiment',
            'negative_sentiment', 'keywords', 'keyword_list',
            'budget_percentage', 'sentiment_distribution',
            'created_at', 'updated_at'
        ]
        read_only_fields = [
            'id', 'user', 'spent', 'mentions_count',
            'positive_sentiment', 'neutral_sentiment', 'negative_sentiment',
            'created_at', 'updated_at'
        ]
    
    def create(self, validated_data):
        """Create service with keywords."""
        keyword_list = validated_data.pop('keyword_list', [])
        service = MonitoringService.objects.create(**validated_data)
        
        # Create keywords
        for keyword_text in keyword_list:
            Keyword.objects.create(service=service, keyword=keyword_text)
        
        return service
    
    def update(self, instance, validated_data):
        """Update service and keywords."""
        keyword_list = validated_data.pop('keyword_list', None)
        
        # Update service fields
        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        instance.save()
        
        # Update keywords if provided
        if keyword_list is not None:
            # Remove old keywords
            instance.keywords.all().delete()
            # Create new keywords
            for keyword_text in keyword_list:
                Keyword.objects.create(service=instance, keyword=keyword_text)
        
        return instance


class MonitoringServiceListSerializer(serializers.ModelSerializer):
    """Lightweight serializer for listing services."""
    
    keywords_count = serializers.SerializerMethodField()
    budget_percentage = serializers.ReadOnlyField()
    
    class Meta:
        model = MonitoringService
        fields = [
            'id', 'name', 'status', 'monitoring_mode', 'budget_type',
            'budget_amount', 'spent', 'mentions_count', 'keywords_count',
            'budget_percentage', 'created_at'
        ]
    
    def get_keywords_count(self, obj):
        return obj.keywords.filter(is_active=True).count()


class MentionSerializer(serializers.ModelSerializer):
    """Serializer for mentions."""
    
    class Meta:
        model = Mention
        fields = [
            'id', 'service', 'title', 'content', 'author', 'source',
            'source_url', 'sentiment', 'sentiment_score', 'relevance_score',
            'published_at', 'engagement_count', 'reach_count',
            'is_read', 'is_starred', 'created_at'
        ]
        read_only_fields = ['id', 'created_at']


class MentionListSerializer(serializers.ModelSerializer):
    """Lightweight serializer for listing mentions."""
    
    class Meta:
        model = Mention
        fields = [
            'id', 'title', 'author', 'source', 'sentiment',
            'published_at', 'is_read', 'is_starred'
        ]


class AlertSerializer(serializers.ModelSerializer):
    """Serializer for alerts."""
    
    service_name = serializers.CharField(source='service.name', read_only=True)
    
    class Meta:
        model = Alert
        fields = [
            'id', 'service', 'service_name', 'user', 'alert_type',
            'priority', 'title', 'message', 'is_read', 'read_at',
            'created_at'
        ]
        read_only_fields = ['id', 'user', 'created_at']


class DashboardStatsSerializer(serializers.Serializer):
    """Serializer for dashboard statistics."""
    
    active_services = serializers.IntegerField()
    total_mentions = serializers.IntegerField()
    total_spent = serializers.DecimalField(max_digits=10, decimal_places=2)
    avg_sentiment = serializers.FloatField()
    unread_alerts = serializers.IntegerField()
    recent_services = MonitoringServiceListSerializer(many=True)
    recent_mentions = MentionListSerializer(many=True)
