"""
Tests for accounts app views.
"""
import pytest
from django.urls import reverse
from rest_framework import status
from apps.accounts.models import APIKey


@pytest.mark.django_db
class TestRegisterView:
    """Test user registration endpoint."""
    
    def test_register_user_success(self, api_client):
        """Test successful user registration."""
        url = reverse('register')
        data = {
            'email': 'newuser@example.com',
            'password': 'testpass123',
            'password2': 'testpass123',
            'first_name': 'New',
            'last_name': 'User',
            'user_type': 'single'
        }
        
        response = api_client.post(url, data)
        
        assert response.status_code == status.HTTP_201_CREATED
        assert 'email' in response.data
        assert response.data['email'] == 'newuser@example.com'
    
    def test_register_user_password_mismatch(self, api_client):
        """Test registration with mismatched passwords."""
        url = reverse('register')
        data = {
            'email': 'newuser@example.com',
            'password': 'testpass123',
            'password2': 'differentpass',
            'first_name': 'New',
            'last_name': 'User'
        }
        
        response = api_client.post(url, data)
        
        assert response.status_code == status.HTTP_400_BAD_REQUEST
    
    def test_register_duplicate_email(self, api_client, user):
        """Test registration with existing email."""
        url = reverse('register')
        data = {
            'email': user.email,
            'password': 'testpass123',
            'password2': 'testpass123',
            'first_name': 'Test',
            'last_name': 'User'
        }
        
        response = api_client.post(url, data)
        
        assert response.status_code == status.HTTP_400_BAD_REQUEST


@pytest.mark.django_db
class TestUserViewSet:
    """Test user management endpoints."""
    
    def test_get_current_user(self, authenticated_client, user):
        """Test getting current user details."""
        url = reverse('user-me')
        response = authenticated_client.get(url)
        
        assert response.status_code == status.HTTP_200_OK
        assert response.data['email'] == user.email
    
    def test_update_profile(self, authenticated_client, user):
        """Test updating user profile."""
        url = reverse('user-update-profile')
        data = {
            'first_name': 'Updated',
            'company_name': 'Test Company',
            'profile': {
                'bio': 'Updated bio',
                'industry': 'Technology'
            }
        }
        
        response = authenticated_client.put(url, data, format='json')
        
        assert response.status_code == status.HTTP_200_OK
        assert response.data['first_name'] == 'Updated'
    
    def test_change_password_success(self, authenticated_client, user):
        """Test successful password change."""
        url = reverse('user-change-password')
        data = {
            'old_password': 'testpass123',
            'new_password': 'newpass123',
            'new_password2': 'newpass123'
        }
        
        response = authenticated_client.post(url, data)
        
        assert response.status_code == status.HTTP_200_OK
        
        # Verify new password works
        user.refresh_from_db()
        assert user.check_password('newpass123')
    
    def test_change_password_wrong_old(self, authenticated_client):
        """Test password change with wrong old password."""
        url = reverse('user-change-password')
        data = {
            'old_password': 'wrongpass',
            'new_password': 'newpass123',
            'new_password2': 'newpass123'
        }
        
        response = authenticated_client.post(url, data)
        
        assert response.status_code == status.HTTP_400_BAD_REQUEST


@pytest.mark.django_db
class TestAPIKeyViewSet:
    """Test API key management endpoints."""
    
    def test_list_api_keys(self, authenticated_client, user):
        """Test listing user's API keys."""
        # Create some API keys
        APIKey.objects.create(user=user, name='Key 1', key='key1')
        APIKey.objects.create(user=user, name='Key 2', key='key2')
        
        url = reverse('api-key-list')
        response = authenticated_client.get(url)
        
        assert response.status_code == status.HTTP_200_OK
        assert len(response.data['results']) == 2
    
    def test_create_api_key(self, authenticated_client):
        """Test creating a new API key."""
        url = reverse('api-key-list')
        data = {
            'name': 'Test API Key'
        }
        
        response = authenticated_client.post(url, data)
        
        assert response.status_code == status.HTTP_201_CREATED
        assert 'key' in response.data
        assert response.data['name'] == 'Test API Key'
    
    def test_regenerate_api_key(self, authenticated_client, user):
        """Test regenerating an API key."""
        api_key = APIKey.objects.create(
            user=user,
            name='Test Key',
            key='old_key'
        )
        
        url = reverse('api-key-regenerate', kwargs={'pk': api_key.id})
        response = authenticated_client.post(url)
        
        assert response.status_code == status.HTTP_200_OK
        
        api_key.refresh_from_db()
        assert api_key.key != 'old_key'
    
    def test_delete_api_key(self, authenticated_client, user):
        """Test deleting an API key."""
        api_key = APIKey.objects.create(
            user=user,
            name='Test Key',
            key='test_key'
        )
        
        url = reverse('api-key-detail', kwargs={'pk': api_key.id})
        response = authenticated_client.delete(url)
        
        assert response.status_code == status.HTTP_204_NO_CONTENT
        assert not APIKey.objects.filter(id=api_key.id).exists()


@pytest.mark.django_db
class TestAuthentication:
    """Test JWT authentication."""
    
    def test_obtain_token(self, api_client, user):
        """Test obtaining JWT token."""
        url = reverse('token_obtain_pair')
        data = {
            'email': user.email,
            'password': 'testpass123'
        }
        
        response = api_client.post(url, data)
        
        assert response.status_code == status.HTTP_200_OK
        assert 'access' in response.data
        assert 'refresh' in response.data
    
    def test_refresh_token(self, api_client, user):
        """Test refreshing JWT token."""
        # First get tokens
        obtain_url = reverse('token_obtain_pair')
        obtain_response = api_client.post(obtain_url, {
            'email': user.email,
            'password': 'testpass123'
        })
        
        refresh_token = obtain_response.data['refresh']
        
        # Refresh token
        refresh_url = reverse('token_refresh')
        response = api_client.post(refresh_url, {'refresh': refresh_token})
        
        assert response.status_code == status.HTTP_200_OK
        assert 'access' in response.data
