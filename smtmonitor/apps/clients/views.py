"""
Views for clients app.
"""
from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from django_filters.rest_framework import DjangoFilterBackend
from apps.core.permissions import IsAgencyUser, IsClientManager
from apps.core.pagination import StandardResultsSetPagination
from .models import Client, ClientContact, ClientNote
from .serializers import (
    ClientSerializer, ClientListSerializer,
    ClientContactSerializer, ClientNoteSerializer
)


class ClientViewSet(viewsets.ModelViewSet):
    """
    ViewSet for client management (Agency users only).
    """
    permission_classes = [IsAuthenticated, IsAgencyUser]
    pagination_class = StandardResultsSetPagination
    filter_backends = [DjangoFilterBackend]
    filterset_fields = ['status', 'industry']
    
    def get_queryset(self):
        """Get clients for current agency user."""
        return Client.objects.filter(
            agency=self.request.user,
            is_deleted=False
        ).prefetch_related('contacts')
    
    def get_serializer_class(self):
        """Return appropriate serializer based on action."""
        if self.action == 'list':
            return ClientListSerializer
        return ClientSerializer
    
    def perform_create(self, serializer):
        """Create client for current agency."""
        serializer.save(agency=self.request.user)
    
    @action(detail=True, methods=['get'])
    def services(self, request, pk=None):
        """Get monitoring services for this client."""
        client = self.get_object()
        from apps.monitoring.serializers import MonitoringServiceListSerializer
        services = client.monitoring_services.filter(is_deleted=False)
        serializer = MonitoringServiceListSerializer(services, many=True)
        return Response(serializer.data)
    
    @action(detail=True, methods=['get', 'post'])
    def contacts(self, request, pk=None):
        """Manage client contacts."""
        client = self.get_object()
        
        if request.method == 'GET':
            contacts = client.contacts.all()
            serializer = ClientContactSerializer(contacts, many=True)
            return Response(serializer.data)
        
        elif request.method == 'POST':
            serializer = ClientContactSerializer(data=request.data)
            serializer.is_valid(raise_exception=True)
            serializer.save(client=client)
            return Response(serializer.data, status=status.HTTP_201_CREATED)
    
    @action(detail=True, methods=['get', 'post'])
    def notes(self, request, pk=None):
        """Manage client notes."""
        client = self.get_object()
        
        if request.method == 'GET':
            notes = client.client_notes.all()
            serializer = ClientNoteSerializer(notes, many=True)
            return Response(serializer.data)
        
        elif request.method == 'POST':
            serializer = ClientNoteSerializer(data=request.data)
            serializer.is_valid(raise_exception=True)
            serializer.save(client=client, user=request.user)
            return Response(serializer.data, status=status.HTTP_201_CREATED)


class ClientContactViewSet(viewsets.ModelViewSet):
    """
    ViewSet for client contacts.
    """
    serializer_class = ClientContactSerializer
    permission_classes = [IsAuthenticated, IsAgencyUser]
    
    def get_queryset(self):
        """Get contacts for agency's clients."""
        return ClientContact.objects.filter(
            client__agency=self.request.user
        )


class ClientNoteViewSet(viewsets.ModelViewSet):
    """
    ViewSet for client notes.
    """
    serializer_class = ClientNoteSerializer
    permission_classes = [IsAuthenticated, IsAgencyUser]
    
    def get_queryset(self):
        """Get notes for agency's clients."""
        return ClientNote.objects.filter(
            client__agency=self.request.user
        )
    
    def perform_create(self, serializer):
        """Create note with current user."""
        serializer.save(user=self.request.user)
