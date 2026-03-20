# SMT Monitor Services - Quick Reference

Quick reference for common API operations.

## 🔐 Authentication

```typescript
import { authService } from '@/services';

// Login
const { user, tokens } = await authService.login({ email, password });

// Register
const user = await authService.register({ email, password, password2, first_name, last_name, user_type });

// Get current user
const user = await authService.getCurrentUser();

// Update profile
const user = await authService.updateProfile({ first_name, last_name, company_name });

// Change password
await authService.changePassword(oldPassword, newPassword, confirmPassword);

// Logout
authService.logout();

// Check if authenticated
const isAuth = authService.isAuthenticated();
```

## 📊 Monitoring Services

```typescript
import { monitoringService } from '@/services';

// List services
const { results, count } = await monitoringService.listServices({ status: 'active', page: 1 });

// Get service
const service = await monitoringService.getService(serviceId);

// Create service
const service = await monitoringService.createService({
  name: 'Brand Monitoring',
  monitoring_mode: 'automated',
  budget_type: 'pay-as-you-use',
  budget_amount: 1000,
  start_date: new Date().toISOString(),
  keyword_list: ['keyword1', 'keyword2']
});

// Update service
const service = await monitoringService.updateService(serviceId, { name: 'New Name' });

// Pause/Resume/End
await monitoringService.pauseService(serviceId);
await monitoringService.resumeService(serviceId);
await monitoringService.endService(serviceId);

// Get statistics
const stats = await monitoringService.getServiceStatistics(serviceId);
```

## 💬 Mentions

```typescript
// List mentions
const { results } = await monitoringService.listMentions({
  service: serviceId,
  sentiment: 'positive',
  is_read: false
});

// Get mention
const mention = await monitoringService.getMention(mentionId);

// Mark as read
await monitoringService.markMentionRead(mentionId);

// Toggle star
const { is_starred } = await monitoringService.toggleMentionStar(mentionId);

// Mark all as read
await monitoringService.markAllMentionsRead(serviceId);
```

## 🔔 Alerts

```typescript
// List alerts
const { results } = await monitoringService.listAlerts({ is_read: false });

// Mark as read
await monitoringService.markAlertRead(alertId);

// Mark all as read
await monitoringService.markAllAlertsRead();

// Get unread count
const { unread_count } = await monitoringService.getUnreadAlertsCount();
```

## 📈 Dashboard

```typescript
// Get dashboard stats
const stats = await monitoringService.getDashboardStats();
// Returns: { active_services, total_mentions, total_spent, avg_sentiment, unread_alerts, recent_services, recent_mentions }
```

## 👥 Clients (Agency Only)

```typescript
import { clientService } from '@/services';

// List clients
const { results } = await clientService.listClients({ status: 'active' });

// Get client
const client = await clientService.getClient(clientId);

// Create client
const client = await clientService.createClient({
  name: 'Acme Corp',
  contact_name: 'John Doe',
  contact_email: 'john@acme.com',
  status: 'active',
  total_budget: 5000
});

// Update client
const client = await clientService.updateClient(clientId, { name: 'New Name' });

// Get client services
const services = await clientService.getClientServices(clientId);

// Add contact
const contact = await clientService.addClientContact(clientId, {
  name: 'Jane Smith',
  email: 'jane@acme.com',
  is_primary: true
});

// Add note
const note = await clientService.addClientNote(clientId, {
  note: 'Important meeting',
  is_important: true
});
```

## 💳 Subscriptions

```typescript
import { subscriptionService } from '@/services';

// List plans (public)
const plans = await subscriptionService.listPlans();

// Get plan
const plan = await subscriptionService.getPlan(planId);

// List subscriptions
const subscriptions = await subscriptionService.listSubscriptions();

// Create subscription
const subscription = await subscriptionService.createSubscription({
  plan: planId,
  next_billing_date: nextMonth.toISOString(),
  auto_renew: true
});

// Cancel subscription
await subscriptionService.cancelSubscription(subscriptionId);

// Reactivate subscription
await subscriptionService.reactivateSubscription(subscriptionId);

// Get active subscription
const subscription = await subscriptionService.getActiveSubscription();
```

## 💰 Transactions & Usage

```typescript
// List transactions
const { results } = await subscriptionService.listTransactions({ status: 'completed' });

// List usage records
const { results } = await subscriptionService.listUsageRecords({ service: serviceId });

// Get usage summary
const summary = await subscriptionService.getUsageSummary();
// Returns: { period_start, period_end, total_mentions, total_cost }
```

## 📄 Reports

```typescript
import { reportService } from '@/services';

// List reports
const { results } = await reportService.listReports({ report_type: 'service' });

// Create report
const report = await reportService.createReport({
  service: serviceId,
  title: 'Monthly Report',
  report_type: 'service',
  format: 'pdf',
  date_from: startDate.toISOString(),
  date_to: endDate.toISOString()
});

// Regenerate report
await reportService.regenerateReport(reportId);

// Get download URL
const url = reportService.getReportDownloadUrl(report);
```

## 📅 Scheduled Reports

```typescript
// List scheduled reports
const { results } = await reportService.listScheduledReports({ frequency: 'weekly' });

// Create scheduled report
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

// Toggle active
const { is_active } = await reportService.toggleScheduledReportActive(scheduledId);
```

## 📦 Data Exports

```typescript
// Create export
const exportRequest = await reportService.createExport({
  service: serviceId,
  export_type: 'mentions',
  date_from: startDate.toISOString(),
  date_to: endDate.toISOString(),
  filters: { sentiment: 'positive' }
});

// Get download URL
const { download_url } = await reportService.getExportDownloadUrl(exportId);
```

## 🔑 API Keys

```typescript
import { userService } from '@/services';

// List API keys
const { results } = await userService.listAPIKeys();

// Create API key
const apiKey = await userService.createAPIKey({ name: 'Production Key' });
// Returns key only once!

// Regenerate API key
const apiKey = await userService.regenerateAPIKey(apiKeyId);

// Delete API key
await userService.deleteAPIKey(apiKeyId);
```

## ⚠️ Error Handling

```typescript
import { handleApiError } from '@/services';

try {
  const result = await someApiCall();
} catch (error) {
  const message = handleApiError(error);
  console.error(message);
  // Show toast/notification
}
```

## 🔄 With React Query

```typescript
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

// Query
const { data, isLoading, error } = useQuery({
  queryKey: ['services'],
  queryFn: () => monitoringService.listServices()
});

// Mutation
const queryClient = useQueryClient();

const mutation = useMutation({
  mutationFn: monitoringService.createService,
  onSuccess: () => {
    queryClient.invalidateQueries({ queryKey: ['services'] });
  }
});

// Use mutation
mutation.mutate(serviceData);
```

## 🎯 Common Filters

### Services
```typescript
{
  status: 'active' | 'paused' | 'ended',
  monitoring_mode: 'instant' | 'automated' | 'press-coverage',
  budget_type: 'pay-as-you-use' | 'subscription',
  page: 1,
  page_size: 20
}
```

### Mentions
```typescript
{
  service: serviceId,
  sentiment: 'positive' | 'neutral' | 'negative',
  source: 'twitter' | 'facebook' | 'news' | etc,
  is_read: true | false,
  is_starred: true | false
}
```

### Alerts
```typescript
{
  alert_type: 'budget' | 'mention' | 'sentiment' | 'custom',
  priority: 'low' | 'medium' | 'high' | 'critical',
  is_read: true | false
}
```

### Clients
```typescript
{
  status: 'active' | 'inactive' | 'pending',
  industry: 'Technology' | etc
}
```

## 📱 Pagination Response

All list methods return:
```typescript
{
  count: number,
  next: string | null,
  previous: string | null,
  total_pages: number,
  current_page: number,
  results: T[]
}
```

## 🔧 Configuration

```typescript
import { apiClient, tokenManager } from '@/services';

// Get base URL
const baseURL = apiClient.defaults.baseURL;

// Get tokens
const accessToken = tokenManager.getAccessToken();
const refreshToken = tokenManager.getRefreshToken();

// Set tokens
tokenManager.setTokens(access, refresh);

// Clear tokens
tokenManager.clearTokens();
```

## 📝 TypeScript Types

```typescript
import type {
  User,
  MonitoringService,
  Mention,
  Alert,
  Client,
  SubscriptionPlan,
  Subscription,
  Transaction,
  Report,
  PaginatedResponse
} from '@/services';
```

## 🎨 Response Types

### Single Item
```typescript
const service: MonitoringService = await monitoringService.getService(id);
```

### Paginated List
```typescript
const response: PaginatedResponse<MonitoringService> = await monitoringService.listServices();
const services = response.results;
```

### Array
```typescript
const plans: SubscriptionPlan[] = await subscriptionService.listPlans();
```

### Action Response
```typescript
const result: { status: string } = await monitoringService.pauseService(id);
```

---

**Tip**: Keep this reference handy for quick lookups while coding!
