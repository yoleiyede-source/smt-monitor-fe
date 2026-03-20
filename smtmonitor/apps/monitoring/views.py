"""
Views for monitoring app.
"""
from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from django_filters.rest_framework import DjangoFilterBackend
from django.db.models import Sum, Avg, Count, Q
from apps.core.permissions import IsServiceOwner
from apps.core.pagination import StandardResultsSetPagination
from .models import MonitoringService, Mention, Alert
from .serializers import (
    MonitoringServiceSerializer, MonitoringServiceListSerializer,
    MentionSerializer, MentionListSerializer, AlertSerializer,
    DashboardStatsSerializer
)
from .services import MonitoringServiceService, MentionService, AlertService


class MonitoringServiceViewSet(viewsets.ModelViewSet):
    """
    ViewSet for monitoring services.
    """
    permission_classes = [IsAuthenticated, IsServiceOwner]
    pagination_class = StandardResultsSetPagination
    filter_backends = [DjangoFilterBackend]
    filterset_fields = ['status', 'monitoring_mode', 'budget_type']
    
    def get_queryset(self):
        """Get services for current user."""
        user = self.request.user
        queryset = MonitoringService.objects.filter(is_deleted=False)
        
        if user.user_type == 'agency':
            # Agency users see services for their clients
            queryset = queryset.filter(
                Q(user=user) | Q(client__agency=user)
            )
        else:
            # Single users see only their services
            queryset = queryset.filter(user=user)
        
        return queryset.select_related('user', 'client', 'subscription_plan').prefetch_related('keywords')
    
    def get_serializer_class(self):
        """Return appropriate serializer based on action."""
        if self.action == 'list':
            return MonitoringServiceListSerializer
        return MonitoringServiceSerializer
    
    def perform_create(self, serializer):
        """Create service for current user."""
        serializer.save(user=self.request.user)
    
    @action(detail=True, methods=['post'])
    def pause(self, request, pk=None):
        """Pause a monitoring service."""
        service = self.get_object()
        service.status = 'paused'
        service.save()
        return Response({'status': 'Service paused'})
    
    @action(detail=True, methods=['post'])
    def resume(self, request, pk=None):
        """Resume a paused monitoring service."""
        service = self.get_object()
        service.status = 'active'
        service.save()
        return Response({'status': 'Service resumed'})
    
    @action(detail=True, methods=['post'])
    def end(self, request, pk=None):
        """End a monitoring service."""
        service = self.get_object()
        service.status = 'ended'
        service.save()
        return Response({'status': 'Service ended'})
    
    @action(detail=True, methods=['get'])
    def statistics(self, request, pk=None):
        """Get detailed statistics for a service."""
        service = self.get_object()
        stats = MonitoringServiceService.get_service_statistics(service)
        return Response(stats)


class MentionViewSet(viewsets.ModelViewSet):
    """
    ViewSet for mentions.
    """
    permission_classes = [IsAuthenticated]
    pagination_class = StandardResultsSetPagination
    filter_backends = [DjangoFilterBackend]
    filterset_fields = ['service', 'sentiment', 'source', 'is_read', 'is_starred']
    
    def get_queryset(self):
        """Get mentions for user's services."""
        user = self.request.user
        services = MonitoringService.objects.filter(user=user)
        
        if user.user_type == 'agency':
            services = MonitoringService.objects.filter(
                Q(user=user) | Q(client__agency=user)
            )
        
        return Mention.objects.filter(service__in=services).select_related('service')
    
    def get_serializer_class(self):
        """Return appropriate serializer based on action."""
        if self.action == 'list':
            return MentionListSerializer
        return MentionSerializer
    
    @action(detail=True, methods=['post'])
    def mark_read(self, request, pk=None):
        """Mark mention as read."""
        mention = self.get_object()
        mention.is_read = True
        mention.save()
        return Response({'status': 'Mention marked as read'})
    
    @action(detail=True, methods=['post'])
    def toggle_star(self, request, pk=None):
        """Toggle star status of mention."""
        mention = self.get_object()
        mention.is_starred = not mention.is_starred
        mention.save()
        return Response({'is_starred': mention.is_starred})
    
    @action(detail=False, methods=['post'])
    def mark_all_read(self, request):
        """Mark all mentions as read."""
        service_id = request.data.get('service_id')
        queryset = self.get_queryset()
        
        if service_id:
            queryset = queryset.filter(service_id=service_id)
        
        queryset.update(is_read=True)
        return Response({'status': 'All mentions marked as read'})


class AlertViewSet(viewsets.ModelViewSet):
    """
    ViewSet for alerts.
    """
    serializer_class = AlertSerializer
    permission_classes = [IsAuthenticated]
    pagination_class = StandardResultsSetPagination
    filter_backends = [DjangoFilterBackend]
    filterset_fields = ['alert_type', 'priority', 'is_read']
    
    def get_queryset(self):
        """Get alerts for current user."""
        return Alert.objects.filter(user=self.request.user).select_related('service')
    
    @action(detail=True, methods=['post'])
    def mark_read(self, request, pk=None):
        """Mark alert as read."""
        alert = self.get_object()
        AlertService.mark_alert_read(alert)
        return Response({'status': 'Alert marked as read'})
    
    @action(detail=False, methods=['post'])
    def mark_all_read(self, request):
        """Mark all alerts as read."""
        self.get_queryset().filter(is_read=False).update(is_read=True)
        return Response({'status': 'All alerts marked as read'})
    
    @action(detail=False, methods=['get'])
    def unread_count(self, request):
        """Get count of unread alerts."""
        count = self.get_queryset().filter(is_read=False).count()
        return Response({'unread_count': count})


class DashboardViewSet(viewsets.ViewSet):
    """
    ViewSet for dashboard statistics.
    """
    permission_classes = [IsAuthenticated]
    
    def list(self, request):
        """Get dashboard statistics."""
        user = request.user
        
        # Get user's services
        services = MonitoringService.objects.filter(user=user, is_deleted=False)
        if user.user_type == 'agency':
            services = MonitoringService.objects.filter(
                Q(user=user) | Q(client__agency=user),
                is_deleted=False
            )
        
        # Calculate statistics
        active_services = services.filter(status='active').count()
        total_mentions = services.aggregate(total=Sum('mentions_count'))['total'] or 0
        total_spent = services.aggregate(total=Sum('spent'))['total'] or 0
        
        # Calculate average sentiment
        total_positive = services.aggregate(total=Sum('positive_sentiment'))['total'] or 0
        total_neutral = services.aggregate(total=Sum('neutral_sentiment'))['total'] or 0
        total_negative = services.aggregate(total=Sum('negative_sentiment'))['total'] or 0
        total_sentiments = total_positive + total_neutral + total_negative
        
        if total_sentiments > 0:
            avg_sentiment = (total_positive / total_sentiments) * 100
        else:
            avg_sentiment = 0
        
        # Get unread alerts count
        unread_alerts = Alert.objects.filter(user=user, is_read=False).count()
        
        # Get recent services
        recent_services = services.order_by('-created_at')[:5]
        
        # Get recent mentions
        recent_mentions = Mention.objects.filter(
            service__in=services
        ).order_by('-published_at')[:10]
        
        stats_data = {
            'active_services': active_services,
            'total_mentions': total_mentions,
            'total_spent': total_spent,
            'avg_sentiment': round(avg_sentiment, 2),
            'unread_alerts': unread_alerts,
            'recent_services': recent_services,
            'recent_mentions': recent_mentions,
        }
        
        serializer = DashboardStatsSerializer(stats_data)
        return Response(serializer.data)
