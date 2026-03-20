# SMT Monitor Services - Usage Examples

Complete examples for using the API services in your React components.

## Installation

First, install axios (required dependency):

```bash
npm install axios
# or
pnpm add axios
```

## Setup

1. Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```

2. Update API URL in `.env`:
```env
VITE_API_BASE_URL=http://localhost:8000/api/v1
```

## Authentication Flow

### Login Page

```typescript
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authService } from '@/services';
import { toast } from 'sonner';

export function LoginPage() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const { user, tokens } = await authService.login(formData);
      
      // Store user in context/state
      toast.success(`Welcome back, ${user.full_name}!`);
      
      // Navigate based on user type
      if (user.user_type === 'agency') {
        navigate('/agency/dashboard');
      } else {
        navigate('/dashboard');
      }
    } catch (error: any) {
      toast.error(error.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleLogin}>
      <input
        type="email"
        value={formData.email}
        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
        placeholder="Email"
        required
      />
      <input
        type="password"
        value={formData.password}
        onChange={(e) => setFormData({ ...formData, password: e.target.value })}
        placeholder="Password"
        required
      />
      <button type="submit" disabled={loading}>
        {loading ? 'Logging in...' : 'Login'}
      </button>
    </form>
  );
}
```

### Registration Page

```typescript
import { useState } from 'react';
import { authService } from '@/services';
import { toast } from 'sonner';

export function RegisterPage() {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    password2: '',
    first_name: '',
    last_name: '',
    user_type: 'single' as 'single' | 'agency',
    company_name: ''
  });

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();

    if (formData.password !== formData.password2) {
      toast.error('Passwords do not match');
      return;
    }

    try {
      const user = await authService.register(formData);
      toast.success('Registration successful! Please login.');
      // Navigate to login
    } catch (error: any) {
      toast.error(error.message || 'Registration failed');
    }
  };

  return (
    <form onSubmit={handleRegister}>
      {/* Form fields */}
    </form>
  );
}
```

### Protected Route

```typescript
import { Navigate } from 'react-router-dom';
import { authService } from '@/services';

export function ProtectedRoute({ children }: { children: React.ReactNode }) {
  if (!authService.isAuthenticated()) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
}
```

## Dashboard with React Query

```typescript
import { useQuery } from '@tanstack/react-query';
import { monitoringService } from '@/services';

export function Dashboard() {
  // Fetch dashboard stats
  const { data: stats, isLoading } = useQuery({
    queryKey: ['dashboard-stats'],
    queryFn: () => monitoringService.getDashboardStats(),
    refetchInterval: 30000 // Refetch every 30 seconds
  });

  if (isLoading) return <div>Loading...</div>;

  return (
    <div>
      <div className="stats">
        <div>Active Services: {stats?.active_services}</div>
        <div>Total Mentions: {stats?.total_mentions}</div>
        <div>Total Spent: ${stats?.total_spent}</div>
        <div>Avg Sentiment: {stats?.avg_sentiment}%</div>
        <div>Unread Alerts: {stats?.unread_alerts}</div>
      </div>

      <div className="recent-services">
        {stats?.recent_services.map((service) => (
          <ServiceCard key={service.id} service={service} />
        ))}
      </div>
    </div>
  );
}
```

## Services List with Pagination

```typescript
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { monitoringService, type ServiceFilters } from '@/services';

export function ServicesList() {
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState<ServiceFilters>({
    status: undefined,
    monitoring_mode: undefined
  });

  const { data, isLoading } = useQuery({
    queryKey: ['services', page, filters],
    queryFn: () => monitoringService.listServices({ ...filters, page })
  });

  return (
    <div>
      {/* Filters */}
      <div className="filters">
        <select
          value={filters.status || ''}
          onChange={(e) => setFilters({ ...filters, status: e.target.value as any })}
        >
          <option value="">All Status</option>
          <option value="active">Active</option>
          <option value="paused">Paused</option>
          <option value="ended">Ended</option>
        </select>
      </div>

      {/* Services */}
      <div className="services">
        {data?.results.map((service) => (
          <ServiceCard key={service.id} service={service} />
        ))}
      </div>

      {/* Pagination */}
      <div className="pagination">
        <button
          onClick={() => setPage(p => p - 1)}
          disabled={!data?.previous}
        >
          Previous
        </button>
        <span>Page {data?.current_page} of {data?.total_pages}</span>
        <button
          onClick={() => setPage(p => p + 1)}
          disabled={!data?.next}
        >
          Next
        </button>
      </div>
    </div>
  );
}
```

## Create Service with Mutation

```typescript
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { monitoringService, type CreateServiceData } from '@/services';
import { toast } from 'sonner';

export function CreateServiceModal({ onClose }: { onClose: () => void }) {
  const queryClient = useQueryClient();

  const createMutation = useMutation({
    mutationFn: (data: CreateServiceData) => monitoringService.createService(data),
    onSuccess: (newService) => {
      toast.success('Service created successfully!');
      queryClient.invalidateQueries({ queryKey: ['services'] });
      onClose();
    },
    onError: (error: any) => {
      toast.error(error.message || 'Failed to create service');
    }
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const data: CreateServiceData = {
      name: 'Brand Monitoring',
      monitoring_mode: 'automated',
      budget_type: 'pay-as-you-use',
      budget_amount: 1000,
      start_date: new Date().toISOString(),
      keyword_list: ['brand', 'product']
    };

    createMutation.mutate(data);
  };

  return (
    <form onSubmit={handleSubmit}>
      {/* Form fields */}
      <button type="submit" disabled={createMutation.isPending}>
        {createMutation.isPending ? 'Creating...' : 'Create Service'}
      </button>
    </form>
  );
}
```

## Mentions Feed with Real-time Updates

```typescript
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { monitoringService } from '@/services';
import { useEffect } from 'react';

export function MentionsFeed({ serviceId }: { serviceId: number }) {
  const queryClient = useQueryClient();

  const { data: mentions, isLoading } = useQuery({
    queryKey: ['mentions', serviceId],
    queryFn: () => monitoringService.listMentions({ service: serviceId })
  });

  // Poll for new mentions every 10 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      queryClient.invalidateQueries({ queryKey: ['mentions', serviceId] });
    }, 10000);

    return () => clearInterval(interval);
  }, [serviceId, queryClient]);

  const handleMarkRead = async (mentionId: number) => {
    try {
      await monitoringService.markMentionRead(mentionId);
      queryClient.invalidateQueries({ queryKey: ['mentions'] });
      toast.success('Marked as read');
    } catch (error: any) {
      toast.error(error.message);
    }
  };

  const handleToggleStar = async (mentionId: number) => {
    try {
      await monitoringService.toggleMentionStar(mentionId);
      queryClient.invalidateQueries({ queryKey: ['mentions'] });
    } catch (error: any) {
      toast.error(error.message);
    }
  };

  if (isLoading) return <div>Loading mentions...</div>;

  return (
    <div className="mentions-feed">
      {mentions?.results.map((mention) => (
        <div key={mention.id} className="mention-card">
          <div className="mention-header">
            <span>{mention.author}</span>
            <span>{mention.source}</span>
            <span className={`sentiment-${mention.sentiment}`}>
              {mention.sentiment}
            </span>
          </div>
          <div className="mention-content">{mention.content}</div>
          <div className="mention-actions">
            <button onClick={() => handleMarkRead(mention.id)}>
              {mention.is_read ? 'Unread' : 'Mark Read'}
            </button>
            <button onClick={() => handleToggleStar(mention.id)}>
              {mention.is_starred ? '★' : '☆'}
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
```

## Client Management (Agency)

```typescript
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { clientService } from '@/services';

export function ClientsPage() {
  const queryClient = useQueryClient();

  const { data: clients } = useQuery({
    queryKey: ['clients'],
    queryFn: () => clientService.listClients()
  });

  const createMutation = useMutation({
    mutationFn: clientService.createClient,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['clients'] });
      toast.success('Client created successfully');
    }
  });

  return (
    <div>
      <h1>Clients</h1>
      {clients?.results.map((client) => (
        <ClientCard key={client.id} client={client} />
      ))}
    </div>
  );
}

// Client detail with services
export function ClientDetail({ clientId }: { clientId: number }) {
  const { data: client } = useQuery({
    queryKey: ['client', clientId],
    queryFn: () => clientService.getClient(clientId)
  });

  const { data: services } = useQuery({
    queryKey: ['client-services', clientId],
    queryFn: () => clientService.getClientServices(clientId)
  });

  const { data: notes } = useQuery({
    queryKey: ['client-notes', clientId],
    queryFn: () => clientService.getClientNotes(clientId)
  });

  return (
    <div>
      <h1>{client?.name}</h1>
      <div>Services: {client?.services_count}</div>
      <div>Active Services: {client?.active_services_count}</div>

      <div className="services">
        {services?.map((service) => (
          <ServiceCard key={service.id} service={service} />
        ))}
      </div>

      <div className="notes">
        {notes?.map((note) => (
          <div key={note.id}>{note.note}</div>
        ))}
      </div>
    </div>
  );
}
```

## Subscription Management

```typescript
import { useQuery, useMutation } from '@/services';
import { subscriptionService } from '@/services';

export function PricingPage() {
  // List all available plans (public)
  const { data: plans } = useQuery({
    queryKey: ['plans'],
    queryFn: () => subscriptionService.listPlans()
  });

  const subscribeMutation = useMutation({
    mutationFn: (planId: number) => {
      const nextMonth = new Date();
      nextMonth.setMonth(nextMonth.getMonth() + 1);

      return subscriptionService.createSubscription({
        plan: planId,
        next_billing_date: nextMonth.toISOString(),
        auto_renew: true
      });
    },
    onSuccess: () => {
      toast.success('Subscription activated!');
    }
  });

  return (
    <div className="pricing">
      {plans?.map((plan) => (
        <div key={plan.id} className="plan-card">
          <h3>{plan.name}</h3>
          <div className="price">${plan.price}/{plan.billing_period}</div>
          <ul>
            <li>{plan.mentions_limit.toLocaleString()} mentions/month</li>
            <li>{plan.keywords_limit} keywords per service</li>
            <li>{plan.services_limit} services</li>
            {plan.advanced_reports && <li>Advanced Reports</li>}
            {plan.api_access && <li>API Access</li>}
          </ul>
          <button onClick={() => subscribeMutation.mutate(plan.id)}>
            Subscribe
          </button>
        </div>
      ))}
    </div>
  );
}

// Current subscription
export function SubscriptionStatus() {
  const { data: subscription } = useQuery({
    queryKey: ['active-subscription'],
    queryFn: () => subscriptionService.getActiveSubscription()
  });

  const cancelMutation = useMutation({
    mutationFn: (id: number) => subscriptionService.cancelSubscription(id),
    onSuccess: () => {
      toast.success('Subscription cancelled');
      queryClient.invalidateQueries({ queryKey: ['active-subscription'] });
    }
  });

  if (!subscription) return <div>No active subscription</div>;

  return (
    <div>
      <h2>{subscription.plan_details.name}</h2>
      <div>Status: {subscription.status}</div>
      <div>Next billing: {new Date(subscription.next_billing_date).toLocaleDateString()}</div>
      <button onClick={() => cancelMutation.mutate(subscription.id)}>
        Cancel Subscription
      </button>
    </div>
  );
}
```

## Reports and Exports

```typescript
import { useMutation } from '@tanstack/react-query';
import { reportService } from '@/services';

export function ReportsPage({ serviceId }: { serviceId: number }) {
  const generateReportMutation = useMutation({
    mutationFn: (data: any) => reportService.createReport(data),
    onSuccess: () => {
      toast.success('Report generation started');
    }
  });

  const handleGenerateReport = () => {
    const endDate = new Date();
    const startDate = new Date();
    startDate.setMonth(startDate.getMonth() - 1);

    generateReportMutation.mutate({
      service: serviceId,
      title: 'Monthly Report',
      report_type: 'service',
      format: 'pdf',
      date_from: startDate.toISOString(),
      date_to: endDate.toISOString()
    });
  };

  return (
    <div>
      <button onClick={handleGenerateReport}>
        Generate Monthly Report
      </button>
    </div>
  );
}

// Export mentions
export function ExportMentions({ serviceId }: { serviceId: number }) {
  const exportMutation = useMutation({
    mutationFn: reportService.createExport,
    onSuccess: () => {
      toast.success('Export started. You will be notified when ready.');
    }
  });

  const handleExport = () => {
    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - 7);

    exportMutation.mutate({
      service: serviceId,
      export_type: 'mentions',
      date_from: startDate.toISOString(),
      date_to: endDate.toISOString(),
      filters: { sentiment: 'positive' }
    });
  };

  return (
    <button onClick={handleExport} disabled={exportMutation.isPending}>
      {exportMutation.isPending ? 'Exporting...' : 'Export Last 7 Days'}
    </button>
  );
}
```

## Alerts Notification

```typescript
import { useQuery } from '@tanstack/react-query';
import { monitoringService } from '@/services';
import { useEffect } from 'react';

export function AlertsNotification() {
  const { data: count } = useQuery({
    queryKey: ['unread-alerts-count'],
    queryFn: () => monitoringService.getUnreadAlertsCount(),
    refetchInterval: 15000 // Check every 15 seconds
  });

  useEffect(() => {
    if (count && count.unread_count > 0) {
      // Show notification
      if (Notification.permission === 'granted') {
        new Notification(`You have ${count.unread_count} unread alerts`);
      }
    }
  }, [count]);

  return (
    <div className="alerts-badge">
      {count && count.unread_count > 0 && (
        <span className="badge">{count.unread_count}</span>
      )}
    </div>
  );
}
```

## Custom Hooks

```typescript
// useAuth hook
import { create } from 'zustand';
import { authService, type User } from '@/services';

interface AuthStore {
  user: User | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  updateUser: (user: User) => void;
}

export const useAuth = create<AuthStore>((set) => ({
  user: null,
  isAuthenticated: authService.isAuthenticated(),
  
  login: async (email, password) => {
    const { user } = await authService.login({ email, password });
    set({ user, isAuthenticated: true });
  },
  
  logout: () => {
    authService.logout();
    set({ user: null, isAuthenticated: false });
  },
  
  updateUser: (user) => set({ user })
}));

// Usage
function Profile() {
  const { user, logout } = useAuth();

  return (
    <div>
      <h1>{user?.full_name}</h1>
      <button onClick={logout}>Logout</button>
    </div>
  );
}
```

## Error Boundary

```typescript
import { Component, ErrorInfo, ReactNode } from 'react';
import { handleApiError } from '@/services';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Error caught by boundary:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="error-page">
          <h1>Something went wrong</h1>
          <p>{this.state.error?.message}</p>
          <button onClick={() => this.setState({ hasError: false, error: null })}>
            Try again
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
```

These examples cover all major use cases for the SMT Monitor services. Each example demonstrates best practices for error handling, loading states, and React Query integration.
