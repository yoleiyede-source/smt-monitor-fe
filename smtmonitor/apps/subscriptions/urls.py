"""
URL routing for subscriptions app.
"""
from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (
    SubscriptionPlanViewSet, SubscriptionViewSet,
    TransactionViewSet, UsageRecordViewSet
)

router = DefaultRouter()
router.register(r'plans', SubscriptionPlanViewSet, basename='plan')
router.register(r'subscriptions', SubscriptionViewSet, basename='subscription')
router.register(r'transactions', TransactionViewSet, basename='transaction')
router.register(r'usage', UsageRecordViewSet, basename='usage')

urlpatterns = [
    path('', include(router.urls)),
]
