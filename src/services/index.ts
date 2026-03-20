/**
 * Services Index
 * Central export for all API services
 */

// Export services
export { authService } from './auth.service';
export { userService } from './user.service';
export { monitoringService } from './monitoring.service';
export { clientService } from './client.service';
export { subscriptionService } from './subscription.service';
export { reportService } from './report.service';

// Export API config and utilities
export {
  apiClient,
  tokenManager,
  handleApiError,
  buildQueryString,
} from './api.config';

// Export types from auth service
export type {
  LoginCredentials,
  RegisterData,
  AuthTokens,
  User,
  UserProfile,
} from './auth.service';

// Export types from user service
export type {
  APIKey,
  CreateAPIKeyData,
} from './user.service';

// Export types from monitoring service
export type {
  MonitoringService,
  Keyword,
  Mention,
  Alert,
  DashboardStats,
  ServiceFilters,
  MentionFilters,
  AlertFilters,
  CreateServiceData,
} from './monitoring.service';

// Export types from client service
export type {
  Client,
  ClientContact,
  ClientNote,
  ClientFilters,
  CreateClientData,
  CreateContactData,
  CreateNoteData,
} from './client.service';

// Export types from subscription service
export type {
  SubscriptionPlan,
  Subscription,
  Transaction,
  UsageRecord,
  UsageSummary,
  TransactionFilters,
  UsageFilters,
  CreateSubscriptionData,
} from './subscription.service';

// Export types from report service
export type {
  Report,
  ScheduledReport,
  ExportRequest,
  ReportFilters,
  ScheduledReportFilters,
  ExportFilters,
  CreateReportData,
  CreateScheduledReportData,
  CreateExportData,
} from './report.service';

// Export common types from API config
export type {
  ApiResponse,
  PaginatedResponse,
  ApiError,
} from './api.config';
