/**
 * User Service
 * Handles user profile management and API keys
 */
import { apiClient, handleApiError, PaginatedResponse } from './api.config';
import { User } from './auth.service';

export interface APIKey {
  id: number;
  name: string;
  key: string;
  is_active: boolean;
  last_used: string | null;
  expires_at: string | null;
  created_at: string;
}

export interface CreateAPIKeyData {
  name: string;
}

class UserService {
  /**
   * Get current user profile
   */
  async getProfile(): Promise<User> {
    try {
      const response = await apiClient.get<User>('/auth/users/me/');
      return response.data;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  }
  
  /**
   * Update user profile
   */
  async updateProfile(data: Partial<User>): Promise<User> {
    try {
      const response = await apiClient.put<User>('/auth/users/update_profile/', data);
      return response.data;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  }
  
  /**
   * Change password
   */
  async changePassword(
    oldPassword: string,
    newPassword: string,
    confirmPassword: string
  ): Promise<{ message: string }> {
    try {
      const response = await apiClient.post<{ message: string }>('/auth/users/change_password/', {
        old_password: oldPassword,
        new_password: newPassword,
        new_password2: confirmPassword,
      });
      return response.data;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  }
  
  /**
   * List API keys
   */
  async listAPIKeys(): Promise<PaginatedResponse<APIKey>> {
    try {
      const response = await apiClient.get<PaginatedResponse<APIKey>>('/auth/api-keys/');
      return response.data;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  }
  
  /**
   * Create new API key
   */
  async createAPIKey(data: CreateAPIKeyData): Promise<APIKey> {
    try {
      const response = await apiClient.post<APIKey>('/auth/api-keys/', data);
      return response.data;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  }
  
  /**
   * Get API key details
   */
  async getAPIKey(id: number): Promise<APIKey> {
    try {
      const response = await apiClient.get<APIKey>(`/auth/api-keys/${id}/`);
      return response.data;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  }
  
  /**
   * Update API key
   */
  async updateAPIKey(id: number, data: Partial<APIKey>): Promise<APIKey> {
    try {
      const response = await apiClient.patch<APIKey>(`/auth/api-keys/${id}/`, data);
      return response.data;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  }
  
  /**
   * Regenerate API key
   */
  async regenerateAPIKey(id: number): Promise<APIKey> {
    try {
      const response = await apiClient.post<APIKey>(`/auth/api-keys/${id}/regenerate/`);
      return response.data;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  }
  
  /**
   * Delete API key
   */
  async deleteAPIKey(id: number): Promise<void> {
    try {
      await apiClient.delete(`/auth/api-keys/${id}/`);
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  }
}

export const userService = new UserService();
