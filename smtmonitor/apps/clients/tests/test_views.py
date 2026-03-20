"""
Tests for clients app views.
"""
import pytest
from django.urls import reverse
from rest_framework import status
from apps.clients.models import Client, ClientContact, ClientNote
from conftest import ClientFactory, MonitoringServiceFactory


@pytest.mark.django_db
class TestClientViewSet:
    """Test client management endpoints."""
    
    def test_list_clients(self, agency_authenticated_client, agency_user):
        """Test listing clients."""
        ClientFactory.create_batch(3, agency=agency_user)
        
        url = reverse('client-list')
        response = agency_authenticated_client.get(url)
        
        assert response.status_code == status.HTTP_200_OK
        assert response.data['count'] == 3
    
    def test_create_client(self, agency_authenticated_client):
        """Test creating a client."""
        url = reverse('client-list')
        data = {
            'name': 'New Client',
            'industry': 'Technology',
            'contact_email': 'client@example.com',
            'contact_name': 'John Doe',
            'status': 'active',
            'total_budget': 5000.00
        }
        
        response = agency_authenticated_client.post(url, data, format='json')
        
        assert response.status_code == status.HTTP_201_CREATED
        assert response.data['name'] == 'New Client'
        
        # Verify client was created for the agency
        client = Client.objects.get(id=response.data['id'])
        assert client.agency.user_type == 'agency'
    
    def test_retrieve_client(self, agency_authenticated_client, client_obj):
        """Test retrieving a specific client."""
        url = reverse('client-detail', kwargs={'pk': client_obj.id})
        response = agency_authenticated_client.get(url)
        
        assert response.status_code == status.HTTP_200_OK
        assert response.data['id'] == client_obj.id
        assert response.data['name'] == client_obj.name
    
    def test_update_client(self, agency_authenticated_client, client_obj):
        """Test updating a client."""
        url = reverse('client-detail', kwargs={'pk': client_obj.id})
        data = {
            'name': 'Updated Client Name',
            'total_budget': 10000.00
        }
        
        response = agency_authenticated_client.patch(url, data, format='json')
        
        assert response.status_code == status.HTTP_200_OK
        assert response.data['name'] == 'Updated Client Name'
        
        client_obj.refresh_from_db()
        assert client_obj.name == 'Updated Client Name'
    
    def test_delete_client(self, agency_authenticated_client, client_obj):
        """Test deleting a client."""
        url = reverse('client-detail', kwargs={'pk': client_obj.id})
        response = agency_authenticated_client.delete(url)
        
        assert response.status_code == status.HTTP_204_NO_CONTENT
        assert not Client.objects.filter(id=client_obj.id, is_deleted=False).exists()
    
    def test_get_client_services(self, agency_authenticated_client, client_obj):
        """Test getting services for a client."""
        MonitoringServiceFactory.create_batch(
            2,
            user=client_obj.agency,
            client=client_obj
        )
        
        url = reverse('client-services', kwargs={'pk': client_obj.id})
        response = agency_authenticated_client.get(url)
        
        assert response.status_code == status.HTTP_200_OK
        assert len(response.data) == 2
    
    def test_single_user_cannot_access_clients(self, authenticated_client, client_obj):
        """Test that single users cannot access clients."""
        url = reverse('client-list')
        response = authenticated_client.get(url)
        
        assert response.status_code == status.HTTP_403_FORBIDDEN
    
    def test_filter_by_status(self, agency_authenticated_client, agency_user):
        """Test filtering clients by status."""
        ClientFactory(agency=agency_user, status='active')
        ClientFactory(agency=agency_user, status='active')
        ClientFactory(agency=agency_user, status='inactive')
        
        url = reverse('client-list') + '?status=active'
        response = agency_authenticated_client.get(url)
        
        assert response.status_code == status.HTTP_200_OK
        assert response.data['count'] == 2


@pytest.mark.django_db
class TestClientContactViewSet:
    """Test client contact endpoints."""
    
    def test_list_contacts(self, agency_authenticated_client, agency_user, client_obj):
        """Test listing client contacts."""
        ClientContact.objects.create(
            client=client_obj,
            name='Contact 1',
            email='contact1@example.com'
        )
        ClientContact.objects.create(
            client=client_obj,
            name='Contact 2',
            email='contact2@example.com'
        )
        
        url = reverse('contact-list')
        response = agency_authenticated_client.get(url)
        
        assert response.status_code == status.HTTP_200_OK
        assert response.data['count'] == 2
    
    def test_add_client_contact(self, agency_authenticated_client, client_obj):
        """Test adding a contact to a client."""
        url = reverse('client-contacts', kwargs={'pk': client_obj.id})
        data = {
            'name': 'New Contact',
            'email': 'newcontact@example.com',
            'title': 'CEO',
            'is_primary': True
        }
        
        response = agency_authenticated_client.post(url, data, format='json')
        
        assert response.status_code == status.HTTP_201_CREATED
        assert response.data['name'] == 'New Contact'
        
        # Verify contact was created
        assert ClientContact.objects.filter(
            client=client_obj,
            email='newcontact@example.com'
        ).exists()


@pytest.mark.django_db
class TestClientNoteViewSet:
    """Test client note endpoints."""
    
    def test_list_notes(self, agency_authenticated_client, agency_user, client_obj):
        """Test listing client notes."""
        ClientNote.objects.create(
            client=client_obj,
            user=agency_user,
            note='Note 1'
        )
        ClientNote.objects.create(
            client=client_obj,
            user=agency_user,
            note='Note 2'
        )
        
        url = reverse('note-list')
        response = agency_authenticated_client.get(url)
        
        assert response.status_code == status.HTTP_200_OK
        assert response.data['count'] == 2
    
    def test_add_client_note(self, agency_authenticated_client, client_obj):
        """Test adding a note to a client."""
        url = reverse('client-notes', kwargs={'pk': client_obj.id})
        data = {
            'note': 'Important meeting scheduled',
            'is_important': True
        }
        
        response = agency_authenticated_client.post(url, data, format='json')
        
        assert response.status_code == status.HTTP_201_CREATED
        assert response.data['note'] == 'Important meeting scheduled'
        
        # Verify note was created
        assert ClientNote.objects.filter(
            client=client_obj,
            note='Important meeting scheduled'
        ).exists()
    
    def test_create_note(self, agency_authenticated_client, agency_user, client_obj):
        """Test creating a note via standard endpoint."""
        url = reverse('note-list')
        data = {
            'client': client_obj.id,
            'note': 'Test note',
            'is_important': False
        }
        
        response = agency_authenticated_client.post(url, data, format='json')
        
        assert response.status_code == status.HTTP_201_CREATED
        
        # Verify note is associated with correct user
        note = ClientNote.objects.get(id=response.data['id'])
        assert note.user == agency_user
