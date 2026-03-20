/**
 * Monitoring Service
 * Handles monitoring services, mentions, alerts, and dashboard
 */
import { apiClient, proxyApiClient, handleApiError, PaginatedResponse, buildQueryString } from './api.config';

export interface MonitoringService {
  id: number;
  user: number;
  client: number | null;
  name: string;
  description: string;
  status: 'active' | 'paused' | 'ended';
  monitoring_mode: 'instant' | 'automated' | 'press-coverage';
  budget_type: 'pay-as-you-use' | 'subscription';
  budget_amount: number;
  spent: number;
  start_date: string;
  end_date: string | null;
  duration: number | null;
  subscription_plan: number | null;
  mentions_count: number;
  positive_sentiment: number;
  neutral_sentiment: number;
  negative_sentiment: number;
  keywords: Keyword[];
  keyword_list?: string[];
  budget_percentage: number;
  sentiment_distribution: {
    positive: number;
    neutral: number;
    negative: number;
  };
  created_at: string;
  updated_at: string;
}

export interface Keyword {
  id: number;
  keyword: string;
  is_active: boolean;
  created_at: string;
}

export interface Mention {
  id: number;
  service: number;
  title: string;
  content: string;
  author: string;
  source: 'twitter' | 'facebook' | 'instagram' | 'linkedin' | 'news' | 'blog' | 'forum' | 'other';
  source_url: string;
  sentiment: 'positive' | 'neutral' | 'negative';
  sentiment_score: number;
  relevance_score: number;
  published_at: string;
  engagement_count: number;
  reach_count: number;
  is_read: boolean;
  is_starred: boolean;
  created_at: string;
}

export interface Alert {
  id: number;
  service: number;
  service_name: string;
  user: number;
  alert_type: 'budget' | 'mention' | 'sentiment' | 'custom';
  priority: 'low' | 'medium' | 'high' | 'critical';
  title: string;
  message: string;
  is_read: boolean;
  read_at: string | null;
  created_at: string;
}

export interface DashboardStats {
  stats: {
    total_services: number;
    total_instant_monitors: number;
    total_press_coverage: number;
    total_automated_monitors: number;
    active_automated_monitors: number;
    total_mentions: number;
    positive_mentions: number;
    negative_mentions: number;
    neutral_mentions: number;
  };
  services: {
    instant_monitors: Array<Record<string, unknown>>;
    press_coverage: Array<Record<string, unknown>>;
    automated_monitors: Array<Record<string, unknown>>;
  };
  recent_mentions: Array<Record<string, unknown>>;
}

export interface ServiceFilters {
  status?: 'active' | 'paused' | 'ended';
  monitoring_mode?: 'instant' | 'automated' | 'press-coverage';
  budget_type?: 'pay-as-you-use' | 'subscription';
  page?: number;
  page_size?: number;
}

export interface MentionFilters {
  service?: number;
  sentiment?: 'positive' | 'neutral' | 'negative';
  source?: string;
  is_read?: boolean;
  is_starred?: boolean;
  page?: number;
  page_size?: number;
}

export interface AlertFilters {
  alert_type?: 'budget' | 'mention' | 'sentiment' | 'custom';
  priority?: 'low' | 'medium' | 'high' | 'critical';
  is_read?: boolean;
  page?: number;
  page_size?: number;
}

export interface CreateServiceData {
  name: string;
  description?: string;
  monitoring_mode: 'instant' | 'automated' | 'press-coverage';
  budget_type: 'pay-as-you-use' | 'subscription';
  budget_amount: number;
  start_date: string;
  end_date?: string;
  duration?: number;
  keyword_list: string[];
  client?: number;
  subscription_plan?: number;
}

export interface CreateInstantMonitorData {
  primary_context: string;
  secondary_context?: string;
}

export interface CreatePressCoverageData {
  primary_context: string;
  secondary_context?: string;
}

export interface CreateAutomatedMonitorData {
  primary_context: string;
  secondary_context?: string;
  frequency: 'hourly' | 'daily' | 'weekly';
  run_time: string;
  email_address: string;
  start_date?: string;
  search_period_days?: number;
  email_cc_1?: string;
  email_cc_2?: string;
  token_limit: number;
}

export interface InstantMentionResult {
  id?: number;
  title: string;
  url: string;
  snippet?: string;
  sentiment_score?: number;
  sentiment?: 'positive' | 'negative' | 'neutral';
  confidence?: number;
  source_domain?: string;
  /** legacy field some endpoints return as 'source' */
  source?: string;
  /** legacy field some endpoints return as 'published_at' */
  published_at?: string;
  discovered_at?: string;
}

export interface InstantMonitorResult {
  id: number;
  primary_context: string;
  secondary_context: string;
  status: string;
  total_mentions: number;
  mentions: InstantMentionResult[];
  created_at: string;
  completed_at: string;
  message: string;
}

export interface AutomatedMonitorResult {
  id: number;
  primary_context: string;
  secondary_context: string;
  frequency: string;
  run_time: string;
  start_date: string | null;
  search_period_days: number;
  email_address: string;
  email_cc_1: string;
  email_cc_2: string;
  status: string;
  is_active: boolean;
  token_limit: number;
  tokens_consumed: number;
  tokens_remaining: number;
  next_run: string;
  last_run: string | null;
  cancelled_at: string | null;
  created_at: string;
  message: string;
  /** returned on create only */
  cost_per_run?: number;
  estimated_runs?: number;
}

class MonitoringServiceApi {
  /**
   * List monitoring services
   */
  async listServices(filters?: ServiceFilters): Promise<PaginatedResponse<MonitoringService>> {
    try {
      const queryString = buildQueryString(filters || {});
      const response = await apiClient.get<PaginatedResponse<MonitoringService>>(
        `/api/monitoring/services/${queryString}`
      );
      return response.data;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  }
  
  /**
   * Get service details
   */
  async getService(id: number): Promise<MonitoringService> {
    try {
      const response = await apiClient.get<MonitoringService>(`/api/monitoring/services/${id}/`);
      return response.data;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  }
  
  /**
   * Create new monitoring service
   */
  async createService(data: CreateServiceData): Promise<MonitoringService> {
    try {
      const response = await apiClient.post<MonitoringService>('/api/monitoring/services/', data);
      return response.data;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  }
  
  /**
   * Update monitoring service
   */
  async updateService(id: number, data: Partial<CreateServiceData>): Promise<MonitoringService> {
    try {
      const response = await apiClient.patch<MonitoringService>(
        `/api/monitoring/services/${id}/`,
        data
      );
      return response.data;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  }
  
  /**
   * Delete monitoring service
   */
  async deleteService(id: number): Promise<void> {
    try {
      await apiClient.delete(`/api/monitoring/services/${id}/`);
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  }
  
  /**
   * Pause service
   */
  async pauseService(id: number): Promise<{ status: string }> {
    try {
      const response = await apiClient.post<{ status: string }>(
        `/api/monitoring/services/${id}/pause/`
      );
      return response.data;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  }
  
  /**
   * Resume service
   */
  async resumeService(id: number): Promise<{ status: string }> {
    try {
      const response = await apiClient.post<{ status: string }>(
        `/api/monitoring/services/${id}/resume/`
      );
      return response.data;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  }
  
  /**
   * End service
   */
  async endService(id: number): Promise<{ status: string }> {
    try {
      const response = await apiClient.post<{ status: string }>(
        `/api/monitoring/services/${id}/end/`
      );
      return response.data;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  }
  
  /**
   * Get service statistics
   */
  async getServiceStatistics(id: number): Promise<Record<string, unknown>> {
    try {
      const response = await apiClient.get(`/api/monitoring/services/${id}/statistics/`);
      return response.data;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  }
  
  /**
   * List mentions
   */
  async listMentions(filters?: MentionFilters): Promise<PaginatedResponse<Mention>> {
    try {
      const queryString = buildQueryString(filters || {});
      const response = await apiClient.get<PaginatedResponse<Mention>>(
        `/api/monitoring/mentions/${queryString}`
      );
      return response.data;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  }
  
  /**
   * Get mention details
   */
  async getMention(id: number): Promise<Mention> {
    try {
      const response = await apiClient.get<Mention>(`/api/monitoring/mentions/${id}/`);
      return response.data;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  }
  
  /**
   * Mark mention as read
   */
  async markMentionRead(id: number): Promise<{ status: string }> {
    try {
      const response = await apiClient.post<{ status: string }>(
        `/api/monitoring/mentions/${id}/mark_read/`
      );
      return response.data;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  }
  
  /**
   * Toggle mention star
   */
  async toggleMentionStar(id: number): Promise<{ is_starred: boolean }> {
    try {
      const response = await apiClient.post<{ is_starred: boolean }>(
        `/api/monitoring/mentions/${id}/toggle_star/`
      );
      return response.data;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  }
  
  /**
   * Mark all mentions as read
   */
  async markAllMentionsRead(serviceId?: number): Promise<{ status: string }> {
    try {
      const response = await apiClient.post<{ status: string }>(
        '/api/monitoring/mentions/mark_all_read/',
        { service_id: serviceId }
      );
      return response.data;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  }
  
  /**
   * List alerts
   */
  async listAlerts(filters?: AlertFilters): Promise<PaginatedResponse<Alert>> {
    try {
      const queryString = buildQueryString(filters || {});
      const response = await apiClient.get<PaginatedResponse<Alert>>(
        `/api/monitoring/alerts/${queryString}`
      );
      return response.data;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  }
  
  /**
   * Mark alert as read
   */
  async markAlertRead(id: number): Promise<{ status: string }> {
    try {
      const response = await apiClient.post<{ status: string }>(
        `/api/monitoring/alerts/${id}/mark_read/`
      );
      return response.data;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  }
  
  /**
   * Mark all alerts as read
   */
  async markAllAlertsRead(): Promise<{ status: string }> {
    try {
      const response = await apiClient.post<{ status: string }>(
        '/api/monitoring/alerts/mark_all_read/'
      );
      return response.data;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  }
  
  /**
   * Get unread alerts count
   */
  async getUnreadAlertsCount(): Promise<{ unread_count: number }> {
    try {
      const response = await apiClient.get<{ unread_count: number }>(
        '/api/monitoring/alerts/unread_count/'
      );
      return response.data;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  }
  
  /**
   * List services for individual user by monitoring mode
   * Uses dedicated per-mode endpoints via Vite proxy
   * Response shape: { stats, results, total, page, page_size, total_pages }
   */
  async getIndividualServices(
    mode: 'instant' | 'automated' | 'press-coverage',
    page = 1,
    pageSize = 12
  ): Promise<{ results: Record<string, any>[]; total: number; total_pages: number; page: number }> {
    const endpointMap: Record<string, string> = {
      instant: '/api/individual/instant-monitors/',
      automated: '/api/individual/automated-monitors/',
      'press-coverage': '/api/individual/press-coverages/',
    };
    try {
      const queryString = buildQueryString({ page, page_size: pageSize });
      const response = await proxyApiClient.get<any>(
        `${endpointMap[mode]}${queryString}`
      );
      const d = response.data;
      // Backend returns { stats, results, total, page, total_pages }
      return {
        results:     Array.isArray(d.results) ? d.results : [],
        total:       d.total ?? d.count ?? 0,
        total_pages: d.total_pages ?? 1,
        page:        d.page ?? page,
      };
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  }

  /**
   * Create instant monitor (individual)
   */
  async createInstantMonitor(data: CreateInstantMonitorData): Promise<InstantMonitorResult> {
    // Re-throw raw so callers can inspect status codes (e.g. 402)
    const response = await proxyApiClient.post<InstantMonitorResult>(
      '/api/individual/new-monitoring/instant/',
      data,
      { timeout: 180000 } // 3 minutes — live web search can be slow
    );
    return response.data;
  }

  /**
   * Create press coverage (individual)
   */
  async createPressCoverage(data: CreatePressCoverageData): Promise<InstantMonitorResult> {
    // Re-throw raw so callers can inspect status codes (e.g. 402)
    const response = await proxyApiClient.post<InstantMonitorResult>(
      '/api/individual/new-monitoring/press-coverage/',
      data,
      { timeout: 180000 } // 3 minutes — live news search can be slow
    );
    return response.data;
  }

  /**
   * Create automated monitor (individual)
   */
  async createAutomatedMonitor(data: CreateAutomatedMonitorData): Promise<AutomatedMonitorResult> {
    try {
      const response = await proxyApiClient.post<AutomatedMonitorResult>(
        '/api/individual/new-monitoring/automated/',
        data
      );
      return response.data;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  }

  /**
   * Fetch a completed instant monitoring task with full mentions list.
   * Falls back gracefully — returns summary with empty mentions if GET fails.
   * Endpoint: GET /api/monitoring-tasks/{id}/
   */
  async getInstantMonitorTask(id: number, fallback?: InstantMonitorResult): Promise<InstantMonitorResult> {
    try {
      const response = await proxyApiClient.get<InstantMonitorResult>(
        `/api/monitoring-tasks/${id}/`
      );
      // Ensure mentions is always an array
      const data = response.data;
      data.mentions = Array.isArray(data.mentions) ? data.mentions : [];
      return data;
    } catch {
      // If fetch fails, return the POST summary we already have (no mentions)
      if (fallback) return { ...fallback, mentions: fallback.mentions ?? [] };
      throw new Error(`Could not retrieve task ${id}`);
    }
  }

  /**
   * Fetch a completed press-coverage task with full mentions list.
   * Falls back gracefully — returns summary with empty mentions if GET fails.
   * Endpoint: GET /api/press-coverage-tasks/{id}/
   */
  async getPressCoverageTask(id: number, fallback?: InstantMonitorResult): Promise<InstantMonitorResult> {
    try {
      const response = await proxyApiClient.get<InstantMonitorResult>(
        `/api/press-coverage-tasks/${id}/`
      );
      const data = response.data;
      data.mentions = Array.isArray(data.mentions) ? data.mentions : [];
      return data;
    } catch {
      if (fallback) return { ...fallback, mentions: fallback.mentions ?? [] };
      throw new Error(`Could not retrieve press-coverage task ${id}`);
    }
  }

  /**
   * Get keyword/entity search suggestions
   * Uses DuckDuckGo autocomplete with user history fallback
   */
  async getSuggestions(q: string): Promise<Array<{ text: string; type: 'suggestion' | 'history' }>> {
    if (!q || q.trim().length < 1) return [];
    try {
      const response = await proxyApiClient.get<{
        suggestions: Array<{ text: string; type: 'suggestion' | 'history' }>;
        query: string;
      }>(`/api/search-suggestions/?q=${encodeURIComponent(q.trim())}`);
      return response.data.suggestions ?? [];
    } catch {
      return [];
    }
  }

  /**
   * Cancel an automated monitor and refund remaining tokens
   */
  async cancelAutomatedMonitor(monitorId: number): Promise<AutomatedMonitorResult> {
    try {
      const response = await proxyApiClient.post<AutomatedMonitorResult>(
        `/api/individual/automated-monitors/${monitorId}/cancel/`
      );
      return response.data;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  }

  /**
   * Reactivate a cancelled/inactive automated monitor with a new token limit
   */
  async reactivateAutomatedMonitor(monitorId: number, tokenLimit: number): Promise<AutomatedMonitorResult> {
    try {
      const response = await proxyApiClient.post<AutomatedMonitorResult>(
        `/api/individual/automated-monitors/${monitorId}/reactivate/`,
        { token_limit: tokenLimit }
      );
      return response.data;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  }

  /**
   * Get dashboard statistics (individual)
   * Calls through the Vite proxy: /api/dashboard/individual → backend
   */
  async getDashboardStats(): Promise<DashboardStats> {
    try {
      const response = await proxyApiClient.get<DashboardStats>('/api/dashboard/individual/');
      console.debug('[getDashboardStats] raw response:', JSON.stringify((response.data as any)?.stats));
      return response.data;
    } catch (error) {
      console.error('[getDashboardStats] error:', error);
      throw new Error(handleApiError(error));
    }
  }
}

export const monitoringService = new MonitoringServiceApi();
