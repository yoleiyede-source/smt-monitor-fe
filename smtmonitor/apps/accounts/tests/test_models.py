"""
Tests for accounts app models.
"""
import pytest
from django.contrib.auth import get_user_model
from apps.accounts.models import UserProfile, APIKey

User = get_user_model()


@pytest.mark.django_db
class TestUserModel:
    """Test User model."""
    
    def test_create_user(self):
        """Test creating a user with email."""
        user = User.objects.create_user(
            email='test@example.com',
            password='testpass123',
            first_name='Test',
            last_name='User'
        )
        
        assert user.email == 'test@example.com'
        assert user.check_password('testpass123')
        assert user.first_name == 'Test'
        assert user.is_active
        assert not user.is_staff
        assert not user.is_superuser
    
    def test_create_superuser(self):
        """Test creating a superuser."""
        user = User.objects.create_superuser(
            email='admin@example.com',
            password='adminpass123'
        )
        
        assert user.email == 'admin@example.com'
        assert user.is_active
        assert user.is_staff
        assert user.is_superuser
    
    def test_user_full_name(self):
        """Test user full_name property."""
        user = User.objects.create_user(
            email='test@example.com',
            password='testpass123',
            first_name='John',
            last_name='Doe'
        )
        
        assert user.full_name == 'John Doe'
    
    def test_user_str(self):
        """Test user string representation."""
        user = User.objects.create_user(
            email='test@example.com',
            password='testpass123'
        )
        
        assert str(user) == 'test@example.com'
    
    def test_user_type_choices(self):
        """Test user type choices."""
        single_user = User.objects.create_user(
            email='single@example.com',
            password='testpass123',
            user_type='single'
        )
        
        agency_user = User.objects.create_user(
            email='agency@example.com',
            password='testpass123',
            user_type='agency'
        )
        
        assert single_user.user_type == 'single'
        assert agency_user.user_type == 'agency'


@pytest.mark.django_db
class TestUserProfileModel:
    """Test UserProfile model."""
    
    def test_create_profile(self, user):
        """Test creating a user profile."""
        profile = UserProfile.objects.create(
            user=user,
            bio='Test bio',
            industry='Technology',
            website='https://example.com'
        )
        
        assert profile.user == user
        assert profile.bio == 'Test bio'
        assert profile.industry == 'Technology'
    
    def test_profile_str(self, user):
        """Test profile string representation."""
        profile = UserProfile.objects.create(user=user)
        assert str(profile) == f"Profile of {user.email}"


@pytest.mark.django_db
class TestAPIKeyModel:
    """Test APIKey model."""
    
    def test_create_api_key(self, user):
        """Test creating an API key."""
        api_key = APIKey.objects.create(
            user=user,
            name='Test API Key',
            key='test_key_123456'
        )
        
        assert api_key.user == user
        assert api_key.name == 'Test API Key'
        assert api_key.is_active
    
    def test_api_key_str(self, user):
        """Test API key string representation."""
        api_key = APIKey.objects.create(
            user=user,
            name='Test Key',
            key='test_key_123'
        )
        
        assert str(api_key) == f"Test Key - {user.email}"
