"""
Serializers for clients app.
"""
from rest_framework import serializers
from .models import Client, ClientContact, ClientNote


class ClientContactSerializer(serializers.ModelSerializer):
    """Serializer for client contacts."""
    
    class Meta:
        model = ClientContact
        fields = [
            'id', 'name', 'title', 'email', 'phone',
            'is_primary', 'created_at'
        ]
        read_only_fields = ['id', 'created_at']


class ClientNoteSerializer(serializers.ModelSerializer):
    """Serializer for client notes."""
    
    user_email = serializers.EmailField(source='user.email', read_only=True)
    user_name = serializers.CharField(source='user.full_name', read_only=True)
    
    class Meta:
        model = ClientNote
        fields = [
            'id', 'note', 'is_important', 'user', 'user_email',
            'user_name', 'created_at'
        ]
        read_only_fields = ['id', 'user', 'created_at']


class ClientSerializer(serializers.ModelSerializer):
    """Serializer for clients."""
    
    contacts = ClientContactSerializer(many=True, read_only=True)
    services_count = serializers.ReadOnlyField()
    active_services_count = serializers.ReadOnlyField()
    
    class Meta:
        model = Client
        fields = [
            'id', 'agency', 'name', 'industry', 'company_size', 'website',
            'contact_name', 'contact_email', 'contact_phone',
            'address', 'city', 'state', 'country', 'postal_code',
            'status', 'total_budget', 'notes', 'logo',
            'contacts', 'services_count', 'active_services_count',
            'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'agency', 'created_at', 'updated_at']


class ClientListSerializer(serializers.ModelSerializer):
    """Lightweight serializer for listing clients."""
    
    services_count = serializers.ReadOnlyField()
    active_services_count = serializers.ReadOnlyField()
    
    class Meta:
        model = Client
        fields = [
            'id', 'name', 'industry', 'status', 'total_budget',
            'services_count', 'active_services_count', 'created_at'
        ]
