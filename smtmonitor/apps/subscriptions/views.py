"""
Views for subscriptions app.
"""
from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated, AllowAny
from django_filters.rest_framework import DjangoFilterBackend
from apps.core.pagination import StandardResultsSetPagination
from .models import SubscriptionPlan, Subscription, Transaction, UsageRecord
from .serializers import (
    SubscriptionPlanSerializer, SubscriptionSerializer,
    TransactionSerializer, UsageRecordSerializer
)


class SubscriptionPlanViewSet(viewsets.ReadOnlyModelViewSet):
    """
    ViewSet for subscription plans (read-only for users).
    """
    queryset = SubscriptionPlan.objects.filter(is_active=True)
    serializer_class = SubscriptionPlanSerializer
    permission_classes = [AllowAny]


class SubscriptionViewSet(viewsets.ModelViewSet):
    """
    ViewSet for user subscriptions.
    """
    serializer_class = SubscriptionSerializer
    permission_classes = [IsAuthenticated]
    
    def get_queryset(self):
        """Get subscriptions for current user."""
        return Subscription.objects.filter(user=self.request.user)
    
    def perform_create(self, serializer):
        """Create subscription for current user."""
        serializer.save(user=self.request.user)
    
    @action(detail=True, methods=['post'])
    def cancel(self, request, pk=None):
        """Cancel a subscription."""
        subscription = self.get_object()
        subscription.status = 'cancelled'
        subscription.cancelled_at = timezone.now()
        subscription.auto_renew = False
        subscription.save()
        
        return Response({
            'status': 'Subscription cancelled',
            'cancelled_at': subscription.cancelled_at
        })
    
    @action(detail=True, methods=['post'])
    def reactivate(self, request, pk=None):
        """Reactivate a cancelled subscription."""
        subscription = self.get_object()
        
        if subscription.status == 'cancelled':
            subscription.status = 'active'
            subscription.auto_renew = True
            subscription.save()
            return Response({'status': 'Subscription reactivated'})
        
        return Response(
            {'error': 'Can only reactivate cancelled subscriptions'},
            status=status.HTTP_400_BAD_REQUEST
        )


class TransactionViewSet(viewsets.ReadOnlyModelViewSet):
    """
    ViewSet for viewing transaction history.
    """
    serializer_class = TransactionSerializer
    permission_classes = [IsAuthenticated]
    pagination_class = StandardResultsSetPagination
    filter_backends = [DjangoFilterBackend]
    filterset_fields = ['transaction_type', 'status']
    
    def get_queryset(self):
        """Get transactions for current user."""
        return Transaction.objects.filter(user=self.request.user)


class UsageRecordViewSet(viewsets.ReadOnlyModelViewSet):
    """
    ViewSet for viewing usage records.
    """
    serializer_class = UsageRecordSerializer
    permission_classes = [IsAuthenticated]
    pagination_class = StandardResultsSetPagination
    filter_backends = [DjangoFilterBackend]
    filterset_fields = ['service', 'is_invoiced']
    
    def get_queryset(self):
        """Get usage records for current user."""
        return UsageRecord.objects.filter(user=self.request.user)
    
    @action(detail=False, methods=['get'])
    def summary(self, request):
        """Get usage summary for current billing period."""
        from django.db.models import Sum
        from django.utils import timezone
        from datetime import timedelta
        
        # Get current month's usage
        now = timezone.now()
        start_of_month = now.replace(day=1, hour=0, minute=0, second=0, microsecond=0)
        
        usage = self.get_queryset().filter(
            period_start__gte=start_of_month
        ).aggregate(
            total_mentions=Sum('mentions_count'),
            total_cost=Sum('total_cost')
        )
        
        return Response({
            'period_start': start_of_month,
            'period_end': now,
            'total_mentions': usage['total_mentions'] or 0,
            'total_cost': usage['total_cost'] or 0,
        })
