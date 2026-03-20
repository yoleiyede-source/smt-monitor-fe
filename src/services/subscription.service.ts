/**
 * Subscription Service
 * Handles subscription plans, user subscriptions, transactions, and usage
 */
import { apiClient, handleApiError, PaginatedResponse, buildQueryString } from './api.config';

export interface SubscriptionPlan {
  id: number;
  name: string;
  plan_type: 'starter' | 'professional' | 'enterprise';
  billing_period: 'monthly' | 'annually';
  price: number;
  currency: string;
  mentions_limit: number;
  keywords_limit: number;
  services_limit: number;
  advanced_reports: boolean;
  api_access: boolean;
  priority_support: boolean;
  custom_alerts: boolean;
  description: string;
  is_active: boolean;
}

export interface Subscription {
  id: number;
  user: number;
  plan: number;
  plan_details: SubscriptionPlan;
  status: 'active' | 'cancelled' | 'expired' | 'past_due';
  start_date: string;
  end_date: string | null;
  next_billing_date: string;
  cancelled_at: string | null;
  payment_method: string;
  last_payment_date: string | null;
  auto_renew: boolean;
  created_at: string;
}

export interface Transaction {
  id: number;
  user: number;
  subscription: number | null;
  transaction_type: 'payment' | 'refund' | 'credit';
  status: 'pending' | 'completed' | 'failed' | 'refunded';
  amount: number;
  currency: string;
  description: string;
  payment_method: string;
  transaction_id: string;
  metadata: Record<string, unknown>;
  created_at: string;
}

export interface UsageRecord {
  id: number;
  user: number;
  service: number;
  service_name: string;
  mentions_count: number;
  cost_per_mention: number;
  total_cost: number;
  period_start: string;
  period_end: string;
  is_invoiced: boolean;
  invoiced_at: string | null;
  created_at: string;
}

export interface UsageSummary {
  period_start: string;
  period_end: string;
  total_mentions: number;
  total_cost: number;
}

export interface TransactionFilters {
  transaction_type?: 'payment' | 'refund' | 'credit';
  status?: 'pending' | 'completed' | 'failed' | 'refunded';
  page?: number;
  page_size?: number;
}

export interface UsageFilters {
  service?: number;
  is_invoiced?: boolean;
  page?: number;
  page_size?: number;
}

export interface CreateSubscriptionData {
  plan: number;
  next_billing_date: string;
  auto_renew?: boolean;
  payment_method?: string;
}

class SubscriptionServiceApi {
  /**
   * List all subscription plans (public)
   */
  async listPlans(): Promise<SubscriptionPlan[]> {
    try {
      const response = await apiClient.get<SubscriptionPlan[]>('/subscriptions/plans/');
      return response.data;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  }
  
  /**
   * Get subscription plan details
   */
  async getPlan(id: number): Promise<SubscriptionPlan> {
    try {
      const response = await apiClient.get<SubscriptionPlan>(`/subscriptions/plans/${id}/`);
      return response.data;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  }
  
  /**
   * List user's subscriptions
   */
  async listSubscriptions(): Promise<Subscription[]> {
    try {
      const response = await apiClient.get<Subscription[]>('/subscriptions/subscriptions/');
      return response.data;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  }
  
  /**
   * Get subscription details
   */
  async getSubscription(id: number): Promise<Subscription> {
    try {
      const response = await apiClient.get<Subscription>(
        `/subscriptions/subscriptions/${id}/`
      );
      return response.data;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  }
  
  /**
   * Create new subscription
   */
  async createSubscription(data: CreateSubscriptionData): Promise<Subscription> {
    try {
      const response = await apiClient.post<Subscription>(
        '/subscriptions/subscriptions/',
        data
      );
      return response.data;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  }
  
  /**
   * Update subscription
   */
  async updateSubscription(
    id: number,
    data: Partial<CreateSubscriptionData>
  ): Promise<Subscription> {
    try {
      const response = await apiClient.patch<Subscription>(
        `/subscriptions/subscriptions/${id}/`,
        data
      );
      return response.data;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  }
  
  /**
   * Cancel subscription
   */
  async cancelSubscription(
    id: number
  ): Promise<{ status: string; cancelled_at: string }> {
    try {
      const response = await apiClient.post<{ status: string; cancelled_at: string }>(
        `/subscriptions/subscriptions/${id}/cancel/`
      );
      return response.data;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  }
  
  /**
   * Reactivate cancelled subscription
   */
  async reactivateSubscription(id: number): Promise<{ status: string }> {
    try {
      const response = await apiClient.post<{ status: string }>(
        `/subscriptions/subscriptions/${id}/reactivate/`
      );
      return response.data;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  }
  
  /**
   * List transactions
   */
  async listTransactions(
    filters?: TransactionFilters
  ): Promise<PaginatedResponse<Transaction>> {
    try {
      const queryString = buildQueryString(filters || {});
      const response = await apiClient.get<PaginatedResponse<Transaction>>(
        `/subscriptions/transactions/${queryString}`
      );
      return response.data;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  }
  
  /**
   * Get transaction details
   */
  async getTransaction(id: number): Promise<Transaction> {
    try {
      const response = await apiClient.get<Transaction>(`/subscriptions/transactions/${id}/`);
      return response.data;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  }
  
  /**
   * List usage records
   */
  async listUsageRecords(filters?: UsageFilters): Promise<PaginatedResponse<UsageRecord>> {
    try {
      const queryString = buildQueryString(filters || {});
      const response = await apiClient.get<PaginatedResponse<UsageRecord>>(
        `/subscriptions/usage/${queryString}`
      );
      return response.data;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  }
  
  /**
   * Get usage summary for current billing period
   */
  async getUsageSummary(): Promise<UsageSummary> {
    try {
      const response = await apiClient.get<UsageSummary>('/subscriptions/usage/summary/');
      return response.data;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  }
  
  /**
   * Get active subscription
   */
  async getActiveSubscription(): Promise<Subscription | null> {
    try {
      const subscriptions = await this.listSubscriptions();
      return subscriptions.find((sub) => sub.status === 'active') || null;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  }
}

export const subscriptionService = new SubscriptionServiceApi();
