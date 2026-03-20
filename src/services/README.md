# SMT Monitor Frontend Services

React services for consuming Django REST API endpoints.

## Overview

This directory contains all API service modules that communicate with the Django backend. Each service is organized by domain and provides type-safe methods for API interactions.

## Services

### 1. Authentication Service (`auth.service.ts`)

Handles user authentication and authorization.

**Methods:**
- `login(credentials)` - Login with email/password
- `register(data)` - Register new user
- `logout()` - Logout and clear tokens
- `getCurrentUser()` - Get current authenticated user
- `updateProfile(data)` - Update user profile
- `changePassword(old, new, confirm)` - Change password
- `refreshToken()` - Refresh JWT access token
- `isAuthenticated()` - Check if user is logged in
- `getAccessToken()` - Get stored access token

**Usage:**
```typescript
import { authService } from '@/services';

// Login
const { user, tokens } = await authService.login({
  email: 'user@example.com',
  password: 'password123'
});

// Register
const newUser = await authService.register({
  email: 'newuser@example.com',
  password: 'password123',
  password2: 'password123',
  first_name: 'John',
  last_name: 'Doe',
  user_type: 'single'
});

// Get current user
const user = await authService.getCurrentUser();

// Logout
authService.logout();
```

### 2. User Service (`user.service.ts`)

Manages user profile and API keys.

**Methods:**
- `getProfile()` - Get user profile
- `updateProfile(data)` - Update profile
- `changePassword(old, new, confirm)` - Change password
- `listAPIKeys()` - List user's API keys
- `createAPIKey(data)` - Create new API key
- `getAPIKey(id)` - Get API key details
- `updateAPIKey(id, data)` - Update API key
- `regenerateAPIKey(id)` - Regenerate API key
- `deleteAPIKey(id)` - Delete API key

**Usage:**
```typescript
import { userService } from '@/services';

// Update profile
const updatedUser = await userService.updateProfile({
  first_name: 'John',
  company_name: 'My Company'
});

// Create API key
const apiKey = await userService.createAPIKey({
  name: 'Production API Key'
});

// List API keys
const { results } = await userService.listAPIKeys();
```

### 3. Monitoring Service (`monitoring.service.ts`)

Handles monitoring services, mentions, alerts, and dashboard.

**Methods:**

**Services:**
- `listServices(filters?)` - List monitoring services
- `getService(id)` - Get service details
- `createService(data)` - Create new service
- `updateService(id, data)` - Update service
- `deleteService(id)` - Delete service
- `pauseService(id)` - Pause service
- `resumeService(id)` - Resume service
- `endService(id)` - End service
- `getServiceStatistics(id)` - Get statistics

**Mentions:**
- `listMentions(filters?)` - List mentions
- `getMention(id)` - Get mention details
- `markMentionRead(id)` - Mark as read
- `toggleMentionStar(id)` - Toggle star
- `markAllMentionsRead(serviceId?)` - Mark all as read

**Alerts:**
- `listAlerts(filters?)` - List alerts
- `markAlertRead(id)` - Mark alert as read
- `markAllAlertsRead()` - Mark all as read
- `getUnreadAlertsCount()` - Get unread count

**Dashboard:**
- `getDashboardStats()` - Get dashboard statistics

**Usage:**
```typescript
import { monitoringService } from '@/services';

// Create service
const service = await monitoringService.createService({
  name: 'Brand Monitoring',
  monitoring_mode: 'automated',
  budget_type: 'pay-as-you-use',
  budget_amount: 1000,
  start_date: new Date().toISOString(),
  keyword_list: ['brand', 'product']
});

// List services with filters
const { results } = await monitoringService.listServices({
  status: 'active',
  page: 1
});

// Get mentions
const mentions = await monitoringService.listMentions({
  service: serviceId,
  sentiment: 'positive'
});

// Get dashboard stats
const stats = await monitoringService.getDashboardStats();
```

### 4. Client Service (`client.service.ts`)

Manages clients for agency users.

**Methods:**
- `listClients(filters?)` - List clients
- `getClient(id)` - Get client details
- `createClient(data)` - Create new client
- `updateClient(id, data)` - Update client
- `deleteClient(id)` - Delete client
- `getClientServices(id)` - Get client's services
- `getClientContacts(clientId)` - Get contacts
- `addClientContact(clientId, data)` - Add contact
- `updateContact(id, data)` - Update contact
- `deleteContact(id)` - Delete contact
- `getClientNotes(clientId)` - Get notes
- `addClientNote(clientId, data)` - Add note
- `listAllContacts()` - List all contacts
- `listAllNotes()` - List all notes

**Usage:**
```typescript
import { clientService } from '@/services';

// Create client (agency only)
const client = await clientService.createClient({
  name: 'Acme Corp',
  industry: 'Technology',
  contact_name: 'John Doe',
  contact_email: 'john@acme.com',
  status: 'active',
  total_budget: 5000
});

// Add contact
const contact = await clientService.addClientContact(clientId, {
  name: 'Jane Smith',
  email: 'jane@acme.com',
  title: 'Marketing Manager',
  is_primary: true
});

// Add note
const note = await clientService.addClientNote(clientId, {
  note: 'Important client meeting scheduled',
  is_important: true
});
```

### 5. Subscription Service (`subscription.service.ts`)

Handles subscriptions, plans, transactions, and usage.

**Methods:**

**Plans:**
- `listPlans()` - List all plans (public)
- `getPlan(id)` - Get plan details

**Subscriptions:**
- `listSubscriptions()` - List user's subscriptions
- `getSubscription(id)` - Get subscription details
- `createSubscription(data)` - Create subscription
- `updateSubscription(id, data)` - Update subscription
- `cancelSubscription(id)` - Cancel subscription
- `reactivateSubscription(id)` - Reactivate subscription
- `getActiveSubscription()` - Get active subscription

**Transactions:**
- `listTransactions(filters?)` - List transactions
- `getTransaction(id)` - Get transaction details

**Usage:**
- `listUsageRecords(filters?)` - List usage records
- `getUsageSummary()` - Get current period summary

**Usage:**
```typescript
import { subscriptionService } from '@/services';

// List plans
const plans = await subscriptionService.listPlans();

// Create subscription
const subscription = await subscriptionService.createSubscription({
  plan: planId,
  next_billing_date: nextMonth.toISOString(),
  auto_renew: true
});

// Get usage summary
const summary = await subscriptionService.getUsageSummary();

// List transactions
const { results } = await subscriptionService.listTransactions({
  status: 'completed'
});
```

### 6. Report Service (`report.service.ts`)

Handles report generation, scheduling, and exports.

**Methods:**

**Reports:**
- `listReports(filters?)` - List reports
- `getReport(id)` - Get report details
- `createReport(data)` - Create report
- `updateReport(id, data)` - Update report
- `deleteReport(id)` - Delete report
- `regenerateReport(id)` - Regenerate report
- `getReportDownloadUrl(report)` - Get download URL

**Scheduled Reports:**
- `listScheduledReports(filters?)` - List scheduled reports
- `getScheduledReport(id)` - Get details
- `createScheduledReport(data)` - Create scheduled report
- `updateScheduledReport(id, data)` - Update
- `deleteScheduledReport(id)` - Delete
- `toggleScheduledReportActive(id)` - Toggle active status

**Exports:**
- `listExports(filters?)` - List export requests
- `getExport(id)` - Get export details
- `createExport(data)` - Create export
- `getExportDownloadUrl(id)` - Get download URL
- `getExportFileUrl(exportRequest)` - Get file URL

**Usage:**
```typescript
import { reportService } from '@/services';

// Create report
const report = await reportService.createReport({
  service: serviceId,
  title: 'Monthly Report',
  report_type: 'service',
  format: 'pdf',
  date_from: startDate.toISOString(),
  date_to: endDate.toISOString()
});

// Schedule report
const scheduled = await reportService.createScheduledReport({
  service: serviceId,
  name: 'Weekly Summary',
  report_type: 'service',
  format: 'pdf',
  frequency: 'weekly',
  next_run: nextWeek.toISOString(),
  send_email: true,
  email_recipients: ['user@example.com']
});

// Create export
const exportRequest = await reportService.createExport({
  service: serviceId,
  export_type: 'mentions',
  date_from: startDate.toISOString(),
  date_to: endDate.toISOString(),
  filters: { sentiment: 'positive' }
});
```

## API Configuration (`api.config.ts`)

Central configuration for all API calls.

**Features:**
- Axios instance with default configuration
- JWT token management (access & refresh)
- Request interceptor (adds auth token)
- Response interceptor (handles token refresh)
- Error handling utilities
- Query string builder

**Token Management:**
```typescript
import { tokenManager } from '@/services';

// Get tokens
const accessToken = tokenManager.getAccessToken();
const refreshToken = tokenManager.getRefreshToken();

// Set tokens
tokenManager.setTokens(accessToken, refreshToken);

// Clear tokens
tokenManager.clearTokens();
```

**Error Handling:**
```typescript
import { handleApiError } from '@/services';

try {
  await someApiCall();
} catch (error) {
  const errorMessage = handleApiError(error);
  console.error(errorMessage);
}
```

## Environment Variables

Create `.env` file in project root:

```env
VITE_API_BASE_URL=http://localhost:8000/api/v1
```

## TypeScript Types

All services are fully typed. Import types from the index:

```typescript
import type {
  User,
  MonitoringService,
  Mention,
  Alert,
  Client,
  SubscriptionPlan,
  Report
} from '@/services';
```

## Usage in Components

### With React Query

```typescript
import { useQuery, useMutation } from '@tanstack/react-query';
import { monitoringService } from '@/services';

// Fetch data
const { data, isLoading } = useQuery({
  queryKey: ['services'],
  queryFn: () => monitoringService.listServices()
});

// Mutations
const createMutation = useMutation({
  mutationFn: monitoringService.createService,
  onSuccess: () => {
    // Invalidate and refetch
    queryClient.invalidateQueries({ queryKey: ['services'] });
  }
});
```

### With Custom Hooks

```typescript
import { useState, useEffect } from 'react';
import { monitoringService } from '@/services';

export function useServices() {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    monitoringService.listServices()
      .then(response => setServices(response.results))
      .finally(() => setLoading(false));
  }, []);

  return { services, loading };
}
```

## Error Handling

All service methods throw errors that should be caught:

```typescript
try {
  const user = await authService.login(credentials);
  // Success
} catch (error) {
  // Error is already formatted by handleApiError
  showNotification(error.message);
}
```

## Authentication Flow

1. User logs in → `authService.login()`
2. Tokens stored in localStorage
3. Subsequent requests include token in header
4. On 401 error, automatically refreshes token
5. If refresh fails, redirects to login

## Pagination

List methods return paginated responses:

```typescript
interface PaginatedResponse<T> {
  count: number;
  next: string | null;
  previous: string | null;
  total_pages: number;
  current_page: number;
  results: T[];
}

// Usage
const { results, count, total_pages } = await monitoringService.listServices({
  page: 1,
  page_size: 20
});
```

## Filtering

Most list methods accept filter parameters:

```typescript
// Services
await monitoringService.listServices({
  status: 'active',
  monitoring_mode: 'automated',
  page: 1
});

// Mentions
await monitoringService.listMentions({
  service: serviceId,
  sentiment: 'positive',
  is_read: false
});

// Clients
await clientService.listClients({
  status: 'active',
  industry: 'Technology'
});
```

## Best Practices

1. **Always handle errors** - Wrap service calls in try-catch
2. **Use TypeScript types** - Import and use provided types
3. **Pagination** - Handle paginated responses properly
4. **Loading states** - Show loading indicators during API calls
5. **Token management** - Let the service handle token refresh
6. **Error messages** - Use handleApiError for consistent messages
7. **React Query** - Use for caching and state management
8. **Environment config** - Use env variables for API URL

## Testing

Mock services in tests:

```typescript
import { vi } from 'vitest';
import { authService } from '@/services';

vi.mock('@/services', () => ({
  authService: {
    login: vi.fn().mockResolvedValue({ user: mockUser, tokens: mockTokens })
  }
}));
```

## File Structure

```
services/
├── api.config.ts          # API configuration & axios setup
├── auth.service.ts        # Authentication
├── user.service.ts        # User management
├── monitoring.service.ts  # Monitoring services
├── client.service.ts      # Client management
├── subscription.service.ts # Subscriptions & billing
├── report.service.ts      # Reports & exports
├── index.ts              # Exports all services
└── README.md             # This file
```

## Contributing

When adding new endpoints:

1. Add method to appropriate service
2. Define TypeScript interfaces for request/response
3. Export types from index.ts
4. Update this README
5. Add error handling
6. Test with actual API
