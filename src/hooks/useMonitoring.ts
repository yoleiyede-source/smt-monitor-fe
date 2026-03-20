// React hooks for monitoring functionality

import { useState, useEffect, useCallback } from 'react';
import {
  MonitoringService,
  Mention,
  Alert,
  Keyword,
  Client,
  User,
  Agency
} from '../lib/types';
import { monitoringService } from '../services/monitoring.service';
import {
  getCurrentUser,
  setCurrentUser,
  getAllServices,
  getServicesByUser,
  getServicesByClient,
  getServicesByAgency,
  saveService,
  deleteService as deleteServiceFromStorage,
  getMentionsByService,
  getAlertsByUser,
  markAlertAsRead,
  markAllAlertsAsRead,
  getKeywordsByService,
  getAllClients,
  getClientsByAgency,
  saveClient,
  deleteClient as deleteClientFromStorage,
  saveAgency,
  getAllAgencies,
  updateMention
} from '../lib/storage';
import { monitoringEngine } from '../lib/monitoringEngine';
import { generateAnalyticsData } from '../lib/mockData';

// Hook for current user
export function useCurrentUser() {
  const [user, setUser] = useState<User | null>(null);
  
  useEffect(() => {
    const currentUser = getCurrentUser();
    setUser(currentUser);
  }, []);
  
  const login = useCallback((userData: User) => {
    setCurrentUser(userData);
    setUser(userData);
  }, []);
  
  const logout = useCallback(() => {
    setCurrentUser(null);
    setUser(null);
  }, []);
  
  return { user, login, logout };
}

// Hook for services
export function useServices(userId?: string, clientId?: string, agencyId?: string) {
  const [services, setServices] = useState<MonitoringService[]>([]);
  const [loading, setLoading] = useState(true);
  
  const loadServices = useCallback(() => {
    setLoading(true);
    let loadedServices: MonitoringService[];
    
    if (clientId) {
      loadedServices = getServicesByClient(clientId);
    } else if (agencyId) {
      loadedServices = getServicesByAgency(agencyId);
    } else if (userId) {
      loadedServices = getServicesByUser(userId);
    } else {
      loadedServices = getAllServices();
    }
    
    setServices(loadedServices);
    setLoading(false);
  }, [userId, clientId, agencyId]);
  
  useEffect(() => {
    loadServices();
    
    // Refresh every 10 seconds to pick up changes
    const interval = setInterval(loadServices, 10000);
    return () => clearInterval(interval);
  }, [loadServices]);
  
  const createService = useCallback((service: MonitoringService) => {
    saveService(service);
    monitoringEngine.initializeService(service);
    loadServices();
  }, [loadServices]);
  
  const updateService = useCallback((service: MonitoringService) => {
    saveService(service);
    loadServices();
  }, [loadServices]);
  
  const deleteService = useCallback((serviceId: string) => {
    deleteServiceFromStorage(serviceId);
    loadServices();
  }, [loadServices]);
  
  return {
    services,
    loading,
    createService,
    updateService,
    deleteService,
    refresh: loadServices
  };
}

// Hook for mentions
export function useMentions(serviceId?: string) {
  const [mentions, setMentions] = useState<Mention[]>([]);
  const [loading, setLoading] = useState(true);
  
  const loadMentions = useCallback(() => {
    setLoading(true);
    const loadedMentions = serviceId 
      ? getMentionsByService(serviceId)
      : [];
    setMentions(loadedMentions);
    setLoading(false);
  }, [serviceId]);
  
  useEffect(() => {
    loadMentions();
    
    // Refresh every 5 seconds for real-time updates
    const interval = setInterval(loadMentions, 5000);
    return () => clearInterval(interval);
  }, [loadMentions]);
  
  const markAsRead = useCallback((mentionId: string) => {
    updateMention(mentionId, { isRead: true });
    loadMentions();
  }, [loadMentions]);
  
  const toggleFlag = useCallback((mentionId: string, isFlagged: boolean) => {
    updateMention(mentionId, { isFlagged });
    loadMentions();
  }, [loadMentions]);
  
  return {
    mentions,
    loading,
    markAsRead,
    toggleFlag,
    refresh: loadMentions
  };
}

// Hook for alerts
export function useAlerts(userId?: string) {
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [loading, setLoading] = useState(true);
  
  const loadAlerts = useCallback(() => {
    setLoading(true);
    const loadedAlerts = userId ? getAlertsByUser(userId) : [];
    setAlerts(loadedAlerts);
    setLoading(false);
  }, [userId]);
  
  useEffect(() => {
    loadAlerts();
    
    // Refresh every 5 seconds
    const interval = setInterval(loadAlerts, 5000);
    return () => clearInterval(interval);
  }, [loadAlerts]);
  
  const markAsRead = useCallback((alertId: string) => {
    markAlertAsRead(alertId);
    loadAlerts();
  }, [loadAlerts]);
  
  const markAllRead = useCallback(() => {
    if (userId) {
      markAllAlertsAsRead(userId);
      loadAlerts();
    }
  }, [userId, loadAlerts]);
  
  const unreadCount = alerts.filter(a => !a.isRead).length;
  
  return {
    alerts,
    loading,
    unreadCount,
    markAsRead,
    markAllRead,
    refresh: loadAlerts
  };
}

// Hook for keywords
export function useKeywords(serviceId?: string) {
  const [keywords, setKeywords] = useState<Keyword[]>([]);
  const [loading, setLoading] = useState(true);
  
  const loadKeywords = useCallback(() => {
    setLoading(true);
    const loadedKeywords = serviceId ? getKeywordsByService(serviceId) : [];
    setKeywords(loadedKeywords);
    setLoading(false);
  }, [serviceId]);
  
  useEffect(() => {
    loadKeywords();
    
    // Refresh every 10 seconds
    const interval = setInterval(loadKeywords, 10000);
    return () => clearInterval(interval);
  }, [loadKeywords]);
  
  return {
    keywords,
    loading,
    refresh: loadKeywords
  };
}

// Hook for clients (agency only)
export function useClients(agencyId?: string) {
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  
  const loadClients = useCallback(() => {
    setLoading(true);
    const loadedClients = agencyId ? getClientsByAgency(agencyId) : getAllClients();
    setClients(loadedClients);
    setLoading(false);
  }, [agencyId]);
  
  useEffect(() => {
    loadClients();
  }, [loadClients]);
  
  const createClient = useCallback((client: Client) => {
    saveClient(client);
    loadClients();
  }, [loadClients]);
  
  const updateClient = useCallback((client: Client) => {
    saveClient(client);
    loadClients();
  }, [loadClients]);
  
  const deleteClient = useCallback((clientId: string) => {
    deleteClientFromStorage(clientId);
    loadClients();
  }, [loadClients]);
  
  return {
    clients,
    loading,
    createClient,
    updateClient,
    deleteClient,
    refresh: loadClients
  };
}

// Hook for analytics
export function useAnalytics(serviceId?: string, days: number = 30) {
  const [analytics, setAnalytics] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  
  useEffect(() => {
    if (!serviceId) {
      setLoading(false);
      return;
    }
    
    setLoading(true);
    // Generate analytics data
    const data = generateAnalyticsData(days);
    setAnalytics({
      serviceId,
      period: days <= 7 ? 'day' : days <= 31 ? 'week' : 'month',
      data
    });
    setLoading(false);
  }, [serviceId, days]);
  
  return { analytics, loading };
}

// Hook for dashboard stats
export function useDashboardStats(userId?: string, agencyId?: string) {
  const [stats, setStats] = useState({
    totalServices: 0,
    activeServices: 0,
    totalMentions: 0,
    totalSpent: 0,
    avgSentiment: 0,
    topSources: [] as { source: string; count: number }[]
  });
  
  useEffect(() => {
    let services: MonitoringService[];
    
    if (agencyId) {
      services = getServicesByAgency(agencyId);
    } else if (userId) {
      services = getServicesByUser(userId);
    } else {
      services = [];
    }
    
    const totalServices = services.length;
    const activeServices = services.filter(s => s.status === 'active').length;
    const totalMentions = services.reduce((sum, s) => sum + s.mentions, 0);
    const totalSpent = services.reduce((sum, s) => sum + s.spent, 0);
    
    const totalPositive = services.reduce((sum, s) => sum + s.sentiment.positive, 0);
    const totalNegative = services.reduce((sum, s) => sum + s.sentiment.negative, 0);
    const avgSentiment = totalMentions > 0 
      ? ((totalPositive - totalNegative) / totalMentions) * 100 
      : 0;
    
    setStats({
      totalServices,
      activeServices,
      totalMentions,
      totalSpent,
      avgSentiment,
      topSources: []
    });
  }, [userId, agencyId]);
  
  return stats;
}

// Hook for API-based dashboard counts (fetches from backend)
import { MonitoringService as ApiMonitoringService } from '../services/monitoring.service';

// Raw task shape returned by /api/dashboard/individual services block
export interface DashboardTask {
  id: number;
  primary_context: string;
  secondary_context?: string;
  status: string;
  total_mentions: number;
  created_at: string;
  completed_at?: string;
  // automated-only fields
  frequency?: string;
  email_notifications?: boolean;
  next_run?: string;
  is_active?: boolean;
  // injected client-side
  monitoring_mode: 'instant' | 'press-coverage' | 'automated';
}

export function useApiDashboardStats() {
  const [stats, setStats] = useState({
    totalActiveServices: 0,
    instantMonitors: 0,
    pressCoverage: 0,
    automatedMonitors: 0,
    recentTasks: [] as DashboardTask[],
    loading: true,
    error: null as string | null,
  });

  const fetchStats = useCallback(async () => {
    try {
      const data = await monitoringService.getDashboardStats();
      // Guard: backend returns { stats: {...}, services: {...}, ... }
      // If the shape is wrong (e.g. 401 returned a non-stats object) fall back to zeros
      const s   = (data as any)?.stats    ?? {};
      const svc = (data as any)?.services ?? {};

      // Combine all task lists, tagging each with monitoring_mode
      const taggedTasks: DashboardTask[] = [
        ...((svc.instant_monitors ?? []) as any[]).map((t: any) => ({ ...t, monitoring_mode: 'instant'        as const })),
        ...((svc.press_coverage   ?? []) as any[]).map((t: any) => ({ ...t, monitoring_mode: 'press-coverage' as const })),
        ...((svc.automated_monitors ?? []) as any[]).map((t: any) => ({ ...t, monitoring_mode: 'automated'    as const })),
      ];

      const instant   = Number(s.total_instant_monitors   ?? 0);
      const press     = Number(s.total_press_coverage      ?? 0);
      const automated = Number(s.total_automated_monitors  ?? 0);

      setStats({
        totalActiveServices: instant + press + automated,
        instantMonitors:     instant,
        automatedMonitors:   automated,
        pressCoverage:       press,
        recentTasks: taggedTasks,
        loading: false,
        error: null,
      });
    } catch (err) {
      console.error('[useApiDashboardStats] fetch failed:', err);
      setStats(prev => ({ ...prev, loading: false, error: (err as Error).message }));
    }
  }, []);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  return { ...stats, refresh: fetchStats };
}
