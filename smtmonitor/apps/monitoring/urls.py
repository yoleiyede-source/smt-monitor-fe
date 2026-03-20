"""
URL routing for monitoring app.
"""
from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (
    MonitoringServiceViewSet, MentionViewSet,
    AlertViewSet, DashboardViewSet
)

router = DefaultRouter()
router.register(r'services', MonitoringServiceViewSet, basename='service')
router.register(r'mentions', MentionViewSet, basename='mention')
router.register(r'alerts', AlertViewSet, basename='alert')
router.register(r'dashboard', DashboardViewSet, basename='dashboard')

urlpatterns = [
    path('', include(router.urls)),
]
