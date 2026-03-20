"""
Tests for clients app models.
"""
import pytest
from apps.clients.models import Client, ClientContact, ClientNote


@pytest.mark.django_db
class TestClientModel:
    """Test Client model."""
    
    def test_create_client(self, agency_user):
        """Test creating a client."""
        client = Client.objects.create(
            agency=agency_user,
            name='Test Client',
            industry='Technology',
            contact_email='client@example.com',
            status='active',
            total_budget=5000.00
        )
        
        assert client.name == 'Test Client'
        assert client.agency == agency_user
        assert client.status == 'active'
    
    def test_client_str(self, client_obj):
        """Test client string representation."""
        expected = f"{client_obj.name} - {client_obj.agency.email}"
        assert str(client_obj) == expected
    
    def test_services_count(self, client_obj):
        """Test services_count property."""
        from conftest import MonitoringServiceFactory
        
        MonitoringServiceFactory(user=client_obj.agency, client=client_obj)
        MonitoringServiceFactory(user=client_obj.agency, client=client_obj)
        
        assert client_obj.services_count == 2
    
    def test_active_services_count(self, client_obj):
        """Test active_services_count property."""
        from conftest import MonitoringServiceFactory
        
        MonitoringServiceFactory(
            user=client_obj.agency,
            client=client_obj,
            status='active'
        )
        MonitoringServiceFactory(
            user=client_obj.agency,
            client=client_obj,
            status='paused'
        )
        
        assert client_obj.active_services_count == 1
    
    def test_soft_delete(self, client_obj):
        """Test soft delete functionality."""
        client_obj.soft_delete()
        
        assert client_obj.is_deleted
        assert client_obj.deleted_at is not None


@pytest.mark.django_db
class TestClientContactModel:
    """Test ClientContact model."""
    
    def test_create_contact(self, client_obj):
        """Test creating a client contact."""
        contact = ClientContact.objects.create(
            client=client_obj,
            name='John Doe',
            title='Marketing Manager',
            email='john@example.com',
            phone='555-1234',
            is_primary=True
        )
        
        assert contact.client == client_obj
        assert contact.name == 'John Doe'
        assert contact.is_primary
    
    def test_contact_str(self, client_obj):
        """Test contact string representation."""
        contact = ClientContact.objects.create(
            client=client_obj,
            name='Jane Smith',
            email='jane@example.com'
        )
        
        expected = f"Jane Smith - {client_obj.name}"
        assert str(contact) == expected


@pytest.mark.django_db
class TestClientNoteModel:
    """Test ClientNote model."""
    
    def test_create_note(self, agency_user, client_obj):
        """Test creating a client note."""
        note = ClientNote.objects.create(
            client=client_obj,
            user=agency_user,
            note='Important client meeting scheduled',
            is_important=True
        )
        
        assert note.client == client_obj
        assert note.user == agency_user
        assert note.is_important
    
    def test_note_str(self, agency_user, client_obj):
        """Test note string representation."""
        note = ClientNote.objects.create(
            client=client_obj,
            user=agency_user,
            note='Test note'
        )
        
        expected = f"Note for {client_obj.name} by {agency_user.email}"
        assert str(note) == expected
