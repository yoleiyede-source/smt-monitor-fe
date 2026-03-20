# SMT Monitor Backend

Django REST API backend for SMT Monitor - Automated media monitoring, social listening, and competitor analysis platform.

## Features

- **User Management**: Custom user model with JWT authentication
- **Monitoring Services**: Create and manage monitoring services with keywords
- **Mentions**: Track and analyze mentions from various sources
- **Alerts**: Real-time alerts for budget, sentiment, and mentions
- **Client Management**: Agency users can manage multiple clients
- **Subscriptions**: Support for both subscription and pay-as-you-use billing
- **Reports**: Generate and schedule reports with multiple formats
- **Data Export**: Export mentions and analytics data

## Tech Stack

- Django 5.0.1
- Django REST Framework 3.14.0
- PostgreSQL
- Redis (for Celery)
- Celery (for async tasks)
- JWT Authentication

## Setup

### Prerequisites

- Python 3.10+
- PostgreSQL
- Redis

### Installation

1. Create virtual environment:
```bash
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
```

2. Install dependencies:
```bash
pip install -r requirements.txt
```

3. Create `.env` file from example:
```bash
cp .env.example .env
```

4. Update `.env` with your configuration:
```
SECRET_KEY=your-secret-key
DEBUG=True
DB_NAME=smtmonitor_db
DB_USER=postgres
DB_PASSWORD=your-password
DB_HOST=localhost
DB_PORT=5432
```

5. Create database:
```bash
createdb smtmonitor_db
```

6. Run migrations:
```bash
python manage.py migrate
```

7. Create superuser:
```bash
python manage.py createsuperuser
```

8. Run development server:
```bash
python manage.py runserver
```

### Running Celery

In a separate terminal:

```bash
# Start Celery worker
celery -A config worker -l info

# Start Celery beat (for scheduled tasks)
celery -A config beat -l info
```

## Testing

### Run all tests:
```bash
pytest
```

### Run tests with coverage:
```bash
pytest --cov=apps --cov-report=html
```

### Run specific test file:
```bash
pytest apps/accounts/tests/test_views.py
```

### Run specific test:
```bash
pytest apps/accounts/tests/test_views.py::TestRegisterView::test_register_user_success
```

### Run tests in parallel:
```bash
pytest -n auto
```

## API Documentation

Once the server is running, visit:

- Swagger UI: http://localhost:8000/api/docs/
- API Schema: http://localhost:8000/api/schema/

## API Endpoints

### Authentication
- `POST /api/v1/auth/register/` - Register new user
- `POST /api/v1/auth/token/` - Obtain JWT token
- `POST /api/v1/auth/token/refresh/` - Refresh JWT token

### Users
- `GET /api/v1/auth/users/me/` - Get current user
- `PUT /api/v1/auth/users/update_profile/` - Update profile
- `POST /api/v1/auth/users/change_password/` - Change password

### Monitoring Services
- `GET /api/v1/monitoring/services/` - List services
- `POST /api/v1/monitoring/services/` - Create service
- `GET /api/v1/monitoring/services/{id}/` - Get service details
- `PATCH /api/v1/monitoring/services/{id}/` - Update service
- `POST /api/v1/monitoring/services/{id}/pause/` - Pause service
- `POST /api/v1/monitoring/services/{id}/resume/` - Resume service

### Mentions
- `GET /api/v1/monitoring/mentions/` - List mentions
- `GET /api/v1/monitoring/mentions/{id}/` - Get mention details
- `POST /api/v1/monitoring/mentions/{id}/mark_read/` - Mark as read
- `POST /api/v1/monitoring/mentions/{id}/toggle_star/` - Toggle star

### Alerts
- `GET /api/v1/monitoring/alerts/` - List alerts
- `POST /api/v1/monitoring/alerts/{id}/mark_read/` - Mark alert as read
- `GET /api/v1/monitoring/alerts/unread_count/` - Get unread count

### Clients (Agency users only)
- `GET /api/v1/clients/clients/` - List clients
- `POST /api/v1/clients/clients/` - Create client
- `GET /api/v1/clients/clients/{id}/` - Get client details
- `PATCH /api/v1/clients/clients/{id}/` - Update client

### Subscriptions
- `GET /api/v1/subscriptions/plans/` - List subscription plans
- `GET /api/v1/subscriptions/subscriptions/` - List subscriptions
- `POST /api/v1/subscriptions/subscriptions/` - Create subscription
- `POST /api/v1/subscriptions/subscriptions/{id}/cancel/` - Cancel subscription

### Reports
- `GET /api/v1/reports/reports/` - List reports
- `POST /api/v1/reports/reports/` - Create report
- `GET /api/v1/reports/scheduled/` - List scheduled reports
- `POST /api/v1/reports/scheduled/` - Create scheduled report

## Project Structure

```
smtmonitor/
├── apps/
│   ├── accounts/       # User authentication and management
│   ├── clients/        # Client management (for agencies)
│   ├── core/           # Core utilities and mixins
│   ├── monitoring/     # Monitoring services, mentions, alerts
│   ├── reports/        # Report generation and exports
│   └── subscriptions/  # Billing and subscriptions
├── config/             # Django settings and configuration
├── logs/              # Application logs
├── media/             # User uploaded files
├── staticfiles/       # Static files
├── conftest.py        # Pytest configuration and fixtures
├── manage.py          # Django management script
├── pytest.ini         # Pytest settings
└── requirements.txt   # Python dependencies
```

## Development

### Code Quality

Run linters and formatters:

```bash
# Black (code formatter)
black .

# isort (import sorting)
isort .

# flake8 (linting)
flake8 .
```

### Database Migrations

```bash
# Create migrations
python manage.py makemigrations

# Apply migrations
python manage.py migrate

# Show migrations
python manage.py showmigrations
```

### Django Shell

```bash
python manage.py shell
```

## Best Practices

1. **Authentication**: All endpoints except registration and token endpoints require JWT authentication
2. **Permissions**: Use appropriate permission classes (IsOwner, IsAgency, etc.)
3. **Validation**: Use serializers for data validation
4. **Async Tasks**: Use Celery for long-running tasks (reports, exports)
5. **Error Handling**: Custom exception handler provides consistent error responses
6. **Soft Delete**: Models use soft delete to preserve data integrity
7. **Timestamps**: All models include created_at and updated_at fields

## Environment Variables

Key environment variables:

- `SECRET_KEY`: Django secret key
- `DEBUG`: Debug mode (True/False)
- `ALLOWED_HOSTS`: Comma-separated list of allowed hosts
- `DB_NAME`, `DB_USER`, `DB_PASSWORD`: Database credentials
- `REDIS_URL`: Redis connection URL
- `CORS_ALLOWED_ORIGINS`: Allowed CORS origins
- `JWT_ACCESS_TOKEN_LIFETIME`: JWT access token lifetime (minutes)
- `EMAIL_HOST`, `EMAIL_HOST_USER`: Email configuration

## Testing Coverage

Current test coverage includes:

- **Accounts App**: User model, authentication, profile management, API keys
- **Monitoring App**: Services, keywords, mentions, alerts, dashboard stats
- **Clients App**: Client management, contacts, notes
- **Subscriptions App**: Plans, subscriptions, transactions, usage records
- **Reports App**: Report generation, scheduled reports, data exports

Run `pytest --cov=apps --cov-report=html` to see detailed coverage report.

## Contributing

1. Create a feature branch
2. Write tests for new functionality
3. Ensure all tests pass
4. Run code formatters
5. Submit pull request

## License

Proprietary - SMT Monitor
