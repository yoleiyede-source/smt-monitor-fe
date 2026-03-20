import { apiClient, proxyApiClient, handleApiError } from './api.config';

// ─── Types ────────────────────────────────────────────────────────────────────

export interface Organization {
  id: number;
  name: string;
  industry: string;
  website: string;
  phone: string;
  is_setup_complete: boolean;
  member_count: number;
  service_count: number;
  owner_name: string;
  owner_email: string;
  created_at: string;
  updated_at: string;
}

export interface OrgMember {
  id: number;
  email: string;
  name: string;
  role: 'admin' | 'viewer';
  is_accepted: boolean;
  user_email: string | null;
  user_first_name: string | null;
  created_at: string;
}

export interface OrgService {
  id: number;
  name: string;
  description: string;
  service_type: 'instant' | 'automated' | 'press_coverage';
  primary_context: string;
  secondary_context: string;
  status: string;
  total_mentions: number;
  task_status: string | null;
  created_by_name: string | null;
  created_at: string;
  monitoring_task_id: number | null;
  press_coverage_task_id: number | null;
  automated_monitor_id: number | null;
}

export interface OrgDashboard {
  organization: Organization;
  stats: {
    total_services: number;
    active_services: number;
    total_members: number;
    total_mentions: number;
    positive_mentions: number;
    negative_mentions: number;
    neutral_mentions: number;
  };
  recent_mentions: Array<{
    id: number;
    title: string;
    url: string;
    source_domain: string;
    sentiment: string;
    discovered_at: string | null;
    service_name: string;
  }>;
}

export interface CreateOrgServicePayload {
  name: string;
  description?: string;
  service_type: 'instant' | 'automated' | 'press_coverage';
  primary_context: string;
  secondary_context?: string;
  // Automated-only fields
  frequency?: 'hourly' | 'daily' | 'weekly';
  run_time?: string;
  start_date?: string;
  search_period_days?: number;
  email_address?: string;
  email_cc_1?: string;
  email_cc_2?: string;
}

// ─── Organization CRUD ────────────────────────────────────────────────────────

export async function fetchOrganizations(): Promise<Organization[]> {
  try {
    const { data } = await apiClient.get<Organization[]>('/api/organizations/');
    return data;
  } catch (err) {
    throw new Error(handleApiError(err));
  }
}

export async function createOrganization(payload: {
  name: string;
  industry?: string;
  website?: string;
  phone?: string;
}): Promise<Organization> {
  try {
    const { data } = await apiClient.post<Organization>('/api/organizations/', payload);
    return data;
  } catch (err) {
    throw new Error(handleApiError(err));
  }
}

export async function updateOrganization(
  orgId: number,
  payload: Partial<{ name: string; industry: string; website: string; phone: string }>
): Promise<Organization> {
  try {
    const { data } = await apiClient.patch<Organization>(`/api/organizations/${orgId}/`, payload);
    return data;
  } catch (err) {
    throw new Error(handleApiError(err));
  }
}

// ─── Members ──────────────────────────────────────────────────────────────────

export async function fetchOrganizationMembers(orgId: number): Promise<OrgMember[]> {
  try {
    const { data } = await apiClient.get<OrgMember[]>(`/api/organizations/${orgId}/members/`);
    return data;
  } catch (err) {
    throw new Error(handleApiError(err));
  }
}

export async function addOrganizationMember(
  orgId: number,
  payload: { name: string; email: string; role: 'admin' | 'viewer' }
): Promise<OrgMember> {
  try {
    const { data } = await apiClient.post<OrgMember>(`/api/organizations/${orgId}/members/`, payload);
    return data;
  } catch (err) {
    throw new Error(handleApiError(err));
  }
}

export async function removeOrganizationMember(orgId: number, memberId: number): Promise<void> {
  try {
    await apiClient.delete(`/api/organizations/${orgId}/members/${memberId}/`);
  } catch (err) {
    throw new Error(handleApiError(err));
  }
}

// ─── Services ─────────────────────────────────────────────────────────────────

export async function fetchOrganizationServices(orgId: number): Promise<OrgService[]> {
  try {
    const { data } = await apiClient.get<OrgService[]>(`/api/organizations/${orgId}/services/`);
    return data;
  } catch (err) {
    throw new Error(handleApiError(err));
  }
}

export async function createOrganizationService(
  orgId: number,
  payload: CreateOrgServicePayload
): Promise<OrgService> {
  // Use proxyApiClient (same as individual billing endpoints) so the backend billing
  // middleware runs and tokens are deducted. Re-throw raw for 402 detection.
  const { data } = await proxyApiClient.post<OrgService>(`/api/organizations/${orgId}/services/`, payload);
  return data;
}

export async function deleteOrganizationService(orgId: number, serviceId: number): Promise<void> {
  try {
    await apiClient.delete(`/api/organizations/${orgId}/services/${serviceId}/`);
  } catch (err) {
    throw new Error(handleApiError(err));
  }
}

// ─── Dashboard ────────────────────────────────────────────────────────────────

export async function fetchOrganizationDashboard(orgId: number): Promise<OrgDashboard> {
  try {
    const { data } = await apiClient.get<OrgDashboard>(`/api/organizations/${orgId}/dashboard/`);
    return data;
  } catch (err) {
    throw new Error(handleApiError(err));
  }
}
