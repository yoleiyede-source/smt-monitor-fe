/**
 * Authentication Service
 * Handles user authentication, registration, and token management
 */
import { apiClient, tokenManager, handleApiError } from './api.config';

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  email: string;
  password: string;
  password2: string;
  first_name: string;
  last_name: string;
  user_type: 'single' | 'agency';
  company_name?: string;
}

export interface AuthTokens {
  access: string;
  refresh: string;
}

export interface User {
  id: number;
  email: string;
  first_name: string;
  last_name: string;
  full_name: string;
  user_type: 'single' | 'agency';
  company_name?: string;
  phone_number?: string;
  avatar?: string;
  email_notifications: boolean;
  alert_threshold: number;
  profile?: UserProfile;
  created_at: string;
  is_active: boolean;
}

export interface UserProfile {
  bio?: string;
  timezone: string;
  language: string;
  industry?: string;
  website?: string;
  address?: string;
  city?: string;
  country?: string;
}

class AuthService {
  /**
   * Login user with email and password
   */
  async login(credentials: LoginCredentials): Promise<{ user: User; tokens: AuthTokens }> {
    try {
      const response = await apiClient.post<AuthTokens>('/auth/token/', credentials);
      const tokens = response.data;
      
      // Store tokens
      tokenManager.setTokens(tokens.access, tokens.refresh);
      
      // Fetch user data
      const user = await this.getCurrentUser();
      
      return { user, tokens };
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  }
  
  /**
   * Register new user
   */
  async register(data: RegisterData): Promise<User> {
    try {
      const response = await apiClient.post<User>('/auth/register/', data);
      return response.data;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  }
  
  /**
   * Logout user
   */
  logout(): void {
    tokenManager.clearTokens();
    // Clear any other user data from storage
    localStorage.removeItem('current_user');
  }
  
  /**
   * Get current authenticated user
   */
  async getCurrentUser(): Promise<User> {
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
   * Refresh access token
   */
  async refreshToken(): Promise<string> {
    try {
      const refreshToken = tokenManager.getRefreshToken();
      
      if (!refreshToken) {
        throw new Error('No refresh token available');
      }
      
      const response = await apiClient.post<{ access: string }>('/auth/token/refresh/', {
        refresh: refreshToken,
      });
      
      const { access } = response.data;
      tokenManager.setAccessToken(access);
      
      return access;
    } catch (error) {
      tokenManager.clearTokens();
      throw new Error(handleApiError(error));
    }
  }
  
  /**
   * Check if user is authenticated
   */
  isAuthenticated(): boolean {
    return !!tokenManager.getAccessToken();
  }
  
  /**
   * Get stored access token
   */
  getAccessToken(): string | null {
    return tokenManager.getAccessToken();
  }
}

export const authService = new AuthService();
