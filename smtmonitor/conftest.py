"""
Pytest configuration and fixtures.
"""
import pytest
from django.contrib.auth import get_user_model
from rest_framework.test import APIClient
from apps.accounts.models import User, UserProfile
from apps.clients.models import Client
from apps.monitoring.models import MonitoringService, Keyword, Mention, Alert
from apps.subscriptions.models import SubscriptionPlan, Subscription
import factory
from factory.django import DjangoModelFactory
from datetime import datetime, timedelta
from django.utils import timezone

User = get_user_model()


# Factories
class UserFactory(DjangoModelFactory):
    """Factory for creating test users."""
    
    class Meta:
        model = User
    
    email = factory.Sequence(lambda n: f'user{n}@example.com')
    first_name = factory.Faker('first_name')
    last_name = factory.Faker('last_name')
    user_type = 'single'
    is_active = True
    
    @factory.post_generation
    def password(self, create, extracted, **kwargs):
        if not create:
            return
        if extracted:
            self.set_password(extracted)
        else:
            self.set_password('testpass123')


class AgencyUserFactory(UserFactory):
    """Factory for creating agency users."""
    user_type = 'agency'
    company_name = factory.Faker('company')


class ClientFactory(DjangoModelFactory):
    """Factory for creating clients."""
    
    class Meta:
        model = Client
    
    agency = factory.SubFactory(AgencyUserFactory)
    name = factory.Faker('company')
    industry = factory.Faker('bs')
    contact_email = factory.Faker('email')
    status = 'active'
    total_budget = 1000.00


class SubscriptionPlanFactory(DjangoModelFactory):
    """Factory for creating subscription plans."""
    
    class Meta:
        model = SubscriptionPlan
    
    name = 'Professional Plan'
    plan_type = 'professional'
    billing_period = 'monthly'
    price = 299.00
    mentions_limit = 50000
    keywords_limit = 50
    services_limit = 10
    is_active = True


class MonitoringServiceFactory(DjangoModelFactory):
    """Factory for creating monitoring services."""
    
    class Meta:
        model = MonitoringService
    
    user = factory.SubFactory(UserFactory)
    name = factory.Faker('catch_phrase')
    description = factory.Faker('text')
    status = 'active'
    monitoring_mode = 'automated'
    budget_type = 'pay-as-you-use'
    budget_amount = 1000.00
    spent = 0.00
    start_date = factory.LazyFunction(timezone.now)
    mentions_count = 0


class KeywordFactory(DjangoModelFactory):
    """Factory for creating keywords."""
    
    class Meta:
        model = Keyword
    
    service = factory.SubFactory(MonitoringServiceFactory)
    keyword = factory.Faker('word')
    is_active = True


class MentionFactory(DjangoModelFactory):
    """Factory for creating mentions."""
    
    class Meta:
        model = Mention
    
    service = factory.SubFactory(MonitoringServiceFactory)
    title = factory.Faker('sentence')
    content = factory.Faker('text')
    author = factory.Faker('name')
    source = 'twitter'
    source_url = factory.Faker('url')
    sentiment = 'positive'
    sentiment_score = 0.5
    published_at = factory.LazyFunction(timezone.now)


# Pytest Fixtures
@pytest.fixture
def api_client():
    """Return API client."""
    return APIClient()


@pytest.fixture
def user(db):
    """Create and return a test user."""
    return UserFactory()


@pytest.fixture
def agency_user(db):
    """Create and return an agency user."""
    return AgencyUserFactory()


@pytest.fixture
def authenticated_client(api_client, user):
    """Return authenticated API client."""
    api_client.force_authenticate(user=user)
    return api_client


@pytest.fixture
def agency_authenticated_client(api_client, agency_user):
    """Return authenticated API client for agency user."""
    api_client.force_authenticate(user=agency_user)
    return api_client


@pytest.fixture
def client_obj(db, agency_user):
    """Create and return a client."""
    return ClientFactory(agency=agency_user)


@pytest.fixture
def monitoring_service(db, user):
    """Create and return a monitoring service."""
    return MonitoringServiceFactory(user=user)


@pytest.fixture
def subscription_plan(db):
    """Create and return a subscription plan."""
    return SubscriptionPlanFactory()
