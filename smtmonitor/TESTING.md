# SMT Monitor Backend - Testing Guide

## Test Suite Overview

The backend includes comprehensive tests for all apps covering:
- **Model tests**: Database models, properties, and relationships
- **View tests**: API endpoints, authentication, permissions
- **Service tests**: Business logic and service layer functions
- **Integration tests**: End-to-end workflows

### Test Coverage by App

#### 1. Accounts App
- User model with custom user manager
- JWT authentication (token obtain, refresh)
- User registration and profile management
- Password change functionality
- API key generation and management

#### 2. Monitoring App  
- Monitoring service CRUD operations
- Service pause/resume/end functionality
- Keyword management
- Mention tracking and filtering
- Alert creation and management
- Dashboard statistics
- Budget checking and tracking
- Sentiment analysis

#### 3. Clients App (Agency users)
- Client management CRUD
- Client contacts management
- Client notes/comments
- Service association with clients
- Permission checks for agency users

#### 4. Subscriptions App
- Subscription plans (public access)
- User subscriptions management
- Subscription cancellation/reactivation
- Transaction history (read-only)
- Usage records tracking
- Pay-as-you-use billing

#### 5. Reports App
- Report generation
- Scheduled reports
- Report regeneration
- Data export requests
- Export file downloads
- Async task mocking

## Setup for Testing

### 1. Install Test Dependencies

Already included in `requirements.txt`:
```bash
pytest==7.4.4
pytest-django==4.7.0
factory-boy==3.3.0
```

### 2. Configure Test Database

Tests use the default database configuration from `.env`. Make sure your PostgreSQL is running.

### 3. Test Configuration

`pytest.ini` configures:
- Test discovery patterns
- Coverage reporting
- Django settings module
- Markers for organizing tests

## Running Tests

### Run All Tests
```bash
pytest
```

### Run with Coverage Report
```bash
pytest --cov=apps --cov-report=html --cov-report=term-missing
```

View HTML coverage report:
```bash
open htmlcov/index.html  # Mac
xdg-open htmlcov/index.html  # Linux
start htmlcov/index.html  # Windows
```

### Run Specific App Tests
```bash
# Accounts app
pytest apps/accounts/tests/

# Monitoring app
pytest apps/monitoring/tests/

# Clients app  
pytest apps/clients/tests/

# Subscriptions app
pytest apps/subscriptions/tests/

# Reports app
pytest apps/reports/tests/
```

### Run Specific Test Files
```bash
pytest apps/accounts/tests/test_views.py
pytest apps/monitoring/tests/test_models.py
```

### Run Specific Test Class
```bash
pytest apps/accounts/tests/test_views.py::TestRegisterView
```

### Run Specific Test Method
```bash
pytest apps/accounts/tests/test_views.py::TestRegisterView::test_register_user_success
```

### Run Tests in Parallel (faster)
```bash
pip install pytest-xdist
pytest -n auto
```

### Run with Verbose Output
```bash
pytest -v
```

### Run Tests Matching Pattern
```bash
pytest -k "test_create"  # Runs all tests with "create" in name
pytest -k "not slow"     # Skip slow tests
```

### Quick Test Script
```bash
# Make executable
chmod +x run_tests.sh

# Run all tests
./run_tests.sh

# Run specific tests
./run_tests.sh apps/accounts/tests/test_views.py
```

### Quick Sanity Check
```bash
python test_quick.py
```

## Test Fixtures

Common fixtures available in `conftest.py`:

- `api_client`: Unauthenticated REST client
- `user`: Regular user instance
- `agency_user`: Agency user instance
- `authenticated_client`: Client authenticated as regular user
- `agency_authenticated_client`: Client authenticated as agency user
- `client_obj`: Client instance (for agency)
- `monitoring_service`: Monitoring service instance
- `subscription_plan`: Subscription plan instance

### Using Fixtures in Tests
```python
@pytest.mark.django_db
def test_example(authenticated_client, user):
    """Test using fixtures."""
    url = reverse('user-me')
    response = authenticated_client.get(url)
    assert response.data['email'] == user.email
```

## Test Factories

Factory Boy factories for creating test data:

- `UserFactory`: Create users
- `AgencyUserFactory`: Create agency users
- `ClientFactory`: Create clients
- `MonitoringServiceFactory`: Create services
- `KeywordFactory`: Create keywords
- `MentionFactory`: Create mentions
- `SubscriptionPlanFactory`: Create plans

### Using Factories
```python
from conftest import UserFactory, MonitoringServiceFactory

# Create single instance
user = UserFactory()

# Create with custom attributes
user = UserFactory(email='custom@example.com')

# Create multiple instances
users = UserFactory.create_batch(5)

# Create related objects
service = MonitoringServiceFactory(user=user)
```

## Writing New Tests

### Test Structure
```python
import pytest
from django.urls import reverse
from rest_framework import status

@pytest.mark.django_db
class TestMyFeature:
    """Test description."""
    
    def test_specific_behavior(self, authenticated_client):
        """Test a specific behavior."""
        # Arrange
        url = reverse('endpoint-name')
        data = {'key': 'value'}
        
        # Act
        response = authenticated_client.post(url, data, format='json')
        
        # Assert
        assert response.status_code == status.HTTP_201_CREATED
        assert response.data['key'] == 'value'
```

### Best Practices

1. **Use `@pytest.mark.django_db`** for tests that access database
2. **Use fixtures** for common setup
3. **Use factories** for creating test data
4. **Test one thing per test** - keep tests focused
5. **Use descriptive names** - test names should explain what they test
6. **Follow AAA pattern** - Arrange, Act, Assert
7. **Mock external services** - use `@patch` for async tasks, external APIs
8. **Test edge cases** - test success and failure scenarios
9. **Check permissions** - verify authorization rules
10. **Verify side effects** - check that actions create expected results

### Example: Complete Test
```python
@pytest.mark.django_db
class TestServiceCreation:
    """Test creating monitoring services."""
    
    def test_create_service_success(self, authenticated_client, user):
        """Test successfully creating a service."""
        url = reverse('service-list')
        data = {
            'name': 'Test Service',
            'monitoring_mode': 'automated',
            'budget_amount': 1000.00,
            'start_date': timezone.now().isoformat(),
            'keyword_list': ['keyword1', 'keyword2']
        }
        
        response = authenticated_client.post(url, data, format='json')
        
        assert response.status_code == status.HTTP_201_CREATED
        assert response.data['name'] == 'Test Service'
        
        # Verify service was created
        service = MonitoringService.objects.get(id=response.data['id'])
        assert service.user == user
        assert service.keywords.count() == 2
    
    def test_create_service_requires_auth(self, api_client):
        """Test that creating service requires authentication."""
        url = reverse('service-list')
        data = {'name': 'Test'}
        
        response = api_client.post(url, data, format='json')
        
        assert response.status_code == status.HTTP_401_UNAUTHORIZED
```

## Continuous Integration

### GitHub Actions Example
```yaml
name: Tests

on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    
    services:
      postgres:
        image: postgres:15
        env:
          POSTGRES_PASSWORD: postgres
        options: >-
          --health-cmd pg_isready
          --health-interval 10s
          --health-timeout 5s
          --health-retries 5
    
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-python@v4
        with:
          python-version: '3.10'
      
      - name: Install dependencies
        run: |
          pip install -r requirements.txt
      
      - name: Run tests
        env:
          DB_HOST: localhost
          DB_PASSWORD: postgres
        run: |
          pytest --cov=apps --cov-report=xml
      
      - name: Upload coverage
        uses: codecov/codecov-action@v3
```

## Debugging Tests

### Run with Debug Output
```bash
pytest -vv --tb=long
```

### Drop into Debugger on Failure
```bash
pytest --pdb
```

### Show Print Statements
```bash
pytest -s
```

### Run Last Failed Tests Only
```bash
pytest --lf
```

### Stop on First Failure
```bash
pytest -x
```

## Test Database Management

Tests automatically:
- Create a test database
- Run migrations
- Clean up between tests
- Drop test database after completion

You can also manually:
```bash
# Keep test database
pytest --reuse-db

# Recreate test database
pytest --create-db
```

## Common Issues

### Issue: Tests fail with database errors
**Solution**: Ensure PostgreSQL is running and credentials in `.env` are correct

### Issue: Import errors
**Solution**: Make sure you're in the virtual environment and all dependencies are installed

### Issue: Async task tests fail
**Solution**: Mock Celery tasks with `@patch` decorator

### Issue: Slow tests
**Solution**: Use `pytest-xdist` to run in parallel: `pytest -n auto`

## Expected Test Results

All tests should pass:
```
==================== test session starts ====================
collected 150 items

apps/accounts/tests/test_models.py ........      [  5%]
apps/accounts/tests/test_views.py ..........     [ 12%]
apps/monitoring/tests/test_models.py .......    [ 17%]
apps/monitoring/tests/test_views.py ........    [ 23%]
apps/monitoring/tests/test_services.py .....    [ 27%]
apps/clients/tests/test_models.py .......       [ 32%]
apps/clients/tests/test_views.py ........       [ 38%]
apps/subscriptions/tests/test_models.py ....    [ 42%]
apps/subscriptions/tests/test_views.py .....    [ 46%]
apps/reports/tests/test_models.py ......        [ 50%]
apps/reports/tests/test_views.py ........       [ 56%]

========== 150 passed in 45.2s ==========
```

## Coverage Goals

Target coverage levels:
- **Overall**: >85%
- **Models**: >90%
- **Views**: >85%
- **Services**: >80%
- **Serializers**: >75%

## Next Steps

1. Run the test suite: `pytest`
2. Check coverage: `pytest --cov=apps --cov-report=html`
3. Review any failing tests
4. Add tests for new features
5. Maintain coverage above 85%

## Resources

- [Pytest Documentation](https://docs.pytest.org/)
- [pytest-django](https://pytest-django.readthedocs.io/)
- [Factory Boy](https://factoryboy.readthedocs.io/)
- [Django Testing](https://docs.djangoproject.com/en/stable/topics/testing/)
- [DRF Testing](https://www.django-rest-framework.org/api-guide/testing/)
