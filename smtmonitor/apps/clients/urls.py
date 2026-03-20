"""
URL routing for clients app.
"""
from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import ClientViewSet, ClientContactViewSet, ClientNoteViewSet

router = DefaultRouter()
router.register(r'clients', ClientViewSet, basename='client')
router.register(r'contacts', ClientContactViewSet, basename='contact')
router.register(r'notes', ClientNoteViewSet, basename='note')

urlpatterns = [
    path('', include(router.urls)),
]
