"""
Test script to run quick checks.
"""
import os
import sys
import django

# Setup Django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
sys.path.insert(0, os.path.dirname(__file__))
django.setup()

from django.contrib.auth import get_user_model
from apps.monitoring.models import MonitoringService
from apps.clients.models import Client
from apps.subscriptions.models import SubscriptionPlan

User = get_user_model()

def run_quick_tests():
    """Run quick sanity checks."""
    print("=" * 50)
    print("SMT Monitor - Quick Test Suite")
    print("=" * 50)
    print()
    
    # Test 1: User creation
    print("Test 1: Creating test user...")
    try:
        user = User.objects.create_user(
            email='test@smtmonitor.com',
            password='testpass123',
            first_name='Test',
            last_name='User',
            user_type='single'
        )
        print(f"✓ User created: {user.email}")
        print(f"  Full name: {user.full_name}")
    except Exception as e:
        print(f"✗ Error: {e}")
        return
    
    # Test 2: Agency user
    print("\nTest 2: Creating agency user...")
    try:
        agency = User.objects.create_user(
            email='agency@smtmonitor.com',
            password='testpass123',
            first_name='Agency',
            last_name='User',
            user_type='agency',
            company_name='Test Agency'
        )
        print(f"✓ Agency created: {agency.email}")
    except Exception as e:
        print(f"✗ Error: {e}")
        return
    
    # Test 3: Client creation
    print("\nTest 3: Creating client for agency...")
    try:
        client = Client.objects.create(
            agency=agency,
            name='Test Client Corp',
            industry='Technology',
            contact_email='client@example.com',
            status='active',
            total_budget=5000.00
        )
        print(f"✓ Client created: {client.name}")
        print(f"  Services count: {client.services_count}")
    except Exception as e:
        print(f"✗ Error: {e}")
        return
    
    # Test 4: Monitoring service
    print("\nTest 4: Creating monitoring service...")
    try:
        from django.utils import timezone
        service = MonitoringService.objects.create(
            user=user,
            name='Brand Monitoring',
            description='Monitor brand mentions',
            status='active',
            monitoring_mode='automated',
            budget_type='pay-as-you-use',
            budget_amount=1000.00,
            start_date=timezone.now()
        )
        print(f"✓ Service created: {service.name}")
        print(f"  Budget: ${service.budget_amount}")
        print(f"  Status: {service.status}")
    except Exception as e:
        print(f"✗ Error: {e}")
        return
    
    # Test 5: Keywords
    print("\nTest 5: Adding keywords...")
    try:
        from apps.monitoring.models import Keyword
        keywords = ['brand', 'product', '#hashtag']
        for kw in keywords:
            Keyword.objects.create(service=service, keyword=kw)
        print(f"✓ Added {len(keywords)} keywords")
    except Exception as e:
        print(f"✗ Error: {e}")
        return
    
    # Test 6: Subscription plan
    print("\nTest 6: Creating subscription plan...")
    try:
        plan = SubscriptionPlan.objects.create(
            name='Professional',
            plan_type='professional',
            billing_period='monthly',
            price=299.00,
            mentions_limit=50000,
            keywords_limit=50,
            services_limit=10,
            is_active=True
        )
        print(f"✓ Plan created: {plan.name}")
        print(f"  Price: ${plan.price}/{plan.billing_period}")
    except Exception as e:
        print(f"✗ Error: {e}")
        return
    
    # Test 7: Service statistics
    print("\nTest 7: Testing service statistics...")
    try:
        service.mentions_count = 100
        service.positive_sentiment = 70
        service.neutral_sentiment = 20
        service.negative_sentiment = 10
        service.save()
        
        distribution = service.sentiment_distribution
        print(f"✓ Sentiment distribution calculated:")
        print(f"  Positive: {distribution['positive']}%")
        print(f"  Neutral: {distribution['neutral']}%")
        print(f"  Negative: {distribution['negative']}%")
    except Exception as e:
        print(f"✗ Error: {e}")
        return
    
    # Cleanup
    print("\nCleaning up test data...")
    try:
        User.objects.filter(email__contains='smtmonitor.com').delete()
        print("✓ Cleanup complete")
    except Exception as e:
        print(f"✗ Error: {e}")
    
    print("\n" + "=" * 50)
    print("All tests passed! ✓")
    print("=" * 50)

if __name__ == '__main__':
    run_quick_tests()
