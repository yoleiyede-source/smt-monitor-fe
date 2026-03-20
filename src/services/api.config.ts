/**
 * API Configuration and Axios Setup
 */
import axios, { AxiosInstance, InternalAxiosRequestConfig, AxiosError } from 'axios';

// API Base URL - Update this based on environment
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8081';

// Create axios instance with default config
export const apiClient: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Token management — uses session token (X-Session-Token header)
const SESSION_TOKEN_KEY = 'session_token';

export const tokenManager = {
  getAccessToken: (): string | null => {
    return localStorage.getItem(SESSION_TOKEN_KEY);
  },

  setAccessToken: (token: string): void => {
    localStorage.setItem(SESSION_TOKEN_KEY, token);
  },

  getRefreshToken: (): string | null => null,
  setRefreshToken: (_token: string): void => {},

  clearTokens: (): void => {
    localStorage.removeItem(SESSION_TOKEN_KEY);
  },

  setTokens: (session: string, _refresh: string): void => {
    tokenManager.setAccessToken(session);
  },
};

// Relative axios client — routes through Vite dev proxy (/api → backend)
// Default timeout is generous; instant-monitor and press-coverage endpoints
// can take significantly longer due to live web searches.
export const proxyApiClient: AxiosInstance = axios.create({
  timeout: 120000, // 2 minutes default
  headers: { 'Content-Type': 'application/json' },
});

proxyApiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = tokenManager.getAccessToken();
    if (token && config.headers) {
      config.headers['X-Session-Token'] = token;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

proxyApiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => Promise.reject(error)
);

// Request interceptor - Add session token header
apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = tokenManager.getAccessToken();
    if (token && config.headers) {
      config.headers['X-Session-Token'] = token;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor - pass through (no token refresh for session-based auth)
apiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => Promise.reject(error)
);

// API Response types
export interface ApiResponse<T> {
  data: T;
  message?: string;
  status: number;
}

export interface PaginatedResponse<T> {
  count: number;
  next: string | null;
  previous: string | null;
  total_pages: number;
  current_page: number;
  results: T[];
}

export interface ApiError {
  error: boolean;
  message: string;
  status_code: number;
  details: Record<string, string[]>;
}

// Helper functions
export const handleApiError = (error: unknown): string => {
  if (axios.isAxiosError(error)) {
    const axiosError = error as AxiosError<ApiError>;
    
    if (axiosError.response?.data) {
      const errorData = axiosError.response.data;
      
      // Backend { success: false, errors: { field: [...] } }
      if ((errorData as unknown as Record<string, unknown>).errors) {
        const errors = (errorData as unknown as Record<string, unknown>).errors as Record<string, string[]>;
        const firstKey = Object.keys(errors)[0];
        const firstVal = errors[firstKey];
        return Array.isArray(firstVal) ? firstVal[0] : String(firstVal);
      }

      // Custom error format from backend
      if (errorData.message) {
        return errorData.message;
      }

      // Field validation errors
      if (errorData.details) {
        const firstError = Object.values(errorData.details)[0];
        return Array.isArray(firstError) ? firstError[0] : String(firstError);
      }
    }
    
    if (axiosError.message) {
      return axiosError.message;
    }
  }
  
  return 'An unexpected error occurred';
};

export const buildQueryString = (params: Record<string, unknown> | object): string => {
  const searchParams = new URLSearchParams();
  
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      searchParams.append(key, String(value));
    }
  });
  
  const queryString = searchParams.toString();
  return queryString ? `?${queryString}` : '';
};
