/**
 * Client Service
 * Handles client management for agency users
 */
import { apiClient, handleApiError, PaginatedResponse, buildQueryString } from './api.config';
import { MonitoringService } from './monitoring.service';

export interface Client {
  id: number;
  agency: number;
  name: string;
  industry: string;
  company_size?: string;
  website?: string;
  contact_name: string;
  contact_email: string;
  contact_phone?: string;
  address?: string;
  city?: string;
  state?: string;
  country?: string;
  postal_code?: string;
  status: 'active' | 'inactive' | 'pending';
  total_budget: number;
  notes?: string;
  logo?: string;
  contacts: ClientContact[];
  services_count: number;
  active_services_count: number;
  created_at: string;
  updated_at: string;
}

export interface ClientContact {
  id: number;
  name: string;
  title?: string;
  email: string;
  phone?: string;
  is_primary: boolean;
  created_at: string;
}

export interface ClientNote {
  id: number;
  note: string;
  is_important: boolean;
  user: number;
  user_email: string;
  user_name: string;
  created_at: string;
}

export interface ClientFilters {
  status?: 'active' | 'inactive' | 'pending';
  industry?: string;
  page?: number;
  page_size?: number;
}

export interface CreateClientData {
  name: string;
  industry?: string;
  company_size?: string;
  website?: string;
  contact_name: string;
  contact_email: string;
  contact_phone?: string;
  address?: string;
  city?: string;
  state?: string;
  country?: string;
  postal_code?: string;
  status?: 'active' | 'inactive' | 'pending';
  total_budget?: number;
  notes?: string;
}

export interface CreateContactData {
  name: string;
  title?: string;
  email: string;
  phone?: string;
  is_primary?: boolean;
}

export interface CreateNoteData {
  note: string;
  is_important?: boolean;
}

class ClientServiceApi {
  /**
   * List clients (agency users only)
   */
  async listClients(filters?: ClientFilters): Promise<PaginatedResponse<Client>> {
    try {
      const queryString = buildQueryString(filters || {});
      const response = await apiClient.get<PaginatedResponse<Client>>(
        `/clients/clients/${queryString}`
      );
      return response.data;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  }
  
  /**
   * Get client details
   */
  async getClient(id: number): Promise<Client> {
    try {
      const response = await apiClient.get<Client>(`/clients/clients/${id}/`);
      return response.data;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  }
  
  /**
   * Create new client
   */
  async createClient(data: CreateClientData): Promise<Client> {
    try {
      const response = await apiClient.post<Client>('/clients/clients/', data);
      return response.data;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  }
  
  /**
   * Update client
   */
  async updateClient(id: number, data: Partial<CreateClientData>): Promise<Client> {
    try {
      const response = await apiClient.patch<Client>(`/clients/clients/${id}/`, data);
      return response.data;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  }
  
  /**
   * Delete client
   */
  async deleteClient(id: number): Promise<void> {
    try {
      await apiClient.delete(`/clients/clients/${id}/`);
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  }
  
  /**
   * Get client's monitoring services
   */
  async getClientServices(id: number): Promise<MonitoringService[]> {
    try {
      const response = await apiClient.get<MonitoringService[]>(
        `/clients/clients/${id}/services/`
      );
      return response.data;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  }
  
  /**
   * Get client contacts
   */
  async getClientContacts(clientId: number): Promise<ClientContact[]> {
    try {
      const response = await apiClient.get<ClientContact[]>(
        `/clients/clients/${clientId}/contacts/`
      );
      return response.data;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  }
  
  /**
   * Add contact to client
   */
  async addClientContact(clientId: number, data: CreateContactData): Promise<ClientContact> {
    try {
      const response = await apiClient.post<ClientContact>(
        `/clients/clients/${clientId}/contacts/`,
        data
      );
      return response.data;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  }
  
  /**
   * Update client contact
   */
  async updateContact(id: number, data: Partial<CreateContactData>): Promise<ClientContact> {
    try {
      const response = await apiClient.patch<ClientContact>(`/clients/contacts/${id}/`, data);
      return response.data;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  }
  
  /**
   * Delete client contact
   */
  async deleteContact(id: number): Promise<void> {
    try {
      await apiClient.delete(`/clients/contacts/${id}/`);
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  }
  
  /**
   * Get client notes
   */
  async getClientNotes(clientId: number): Promise<ClientNote[]> {
    try {
      const response = await apiClient.get<ClientNote[]>(
        `/clients/clients/${clientId}/notes/`
      );
      return response.data;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  }
  
  /**
   * Add note to client
   */
  async addClientNote(clientId: number, data: CreateNoteData): Promise<ClientNote> {
    try {
      const response = await apiClient.post<ClientNote>(
        `/clients/clients/${clientId}/notes/`,
        data
      );
      return response.data;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  }
  
  /**
   * List all contacts (across all clients)
   */
  async listAllContacts(): Promise<PaginatedResponse<ClientContact>> {
    try {
      const response = await apiClient.get<PaginatedResponse<ClientContact>>('/clients/contacts/');
      return response.data;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  }
  
  /**
   * List all notes (across all clients)
   */
  async listAllNotes(): Promise<PaginatedResponse<ClientNote>> {
    try {
      const response = await apiClient.get<PaginatedResponse<ClientNote>>('/clients/notes/');
      return response.data;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  }
}

export const clientService = new ClientServiceApi();
