/**
 * Report Service
 * Handles report generation, scheduled reports, and data exports
 */
import { apiClient, handleApiError, PaginatedResponse, buildQueryString } from './api.config';

export interface Report {
  id: number;
  user: number;
  service: number;
  service_name: string;
  title: string;
  report_type: 'service' | 'sentiment' | 'competitor' | 'custom';
  format: 'pdf' | 'csv' | 'json';
  status: 'pending' | 'processing' | 'completed' | 'failed';
  date_from: string;
  date_to: string;
  file: string | null;
  parameters: Record<string, unknown>;
  error_message: string;
  created_at: string;
}

export interface ScheduledReport {
  id: number;
  user: number;
  service: number;
  service_name: string;
  name: string;
  report_type: 'service' | 'sentiment' | 'competitor' | 'custom';
  format: 'pdf' | 'csv' | 'json';
  frequency: 'daily' | 'weekly' | 'monthly';
  is_active: boolean;
  last_run: string | null;
  next_run: string;
  send_email: boolean;
  email_recipients: string[];
  created_at: string;
}

export interface ExportRequest {
  id: number;
  user: number;
  service: number;
  service_name: string;
  export_type: 'mentions' | 'analytics' | 'full';
  status: 'pending' | 'processing' | 'completed' | 'failed';
  date_from: string;
  date_to: string;
  file: string | null;
  filters: Record<string, unknown>;
  error_message: string;
  created_at: string;
}

export interface ReportFilters {
  service?: number;
  report_type?: 'service' | 'sentiment' | 'competitor' | 'custom';
  status?: 'pending' | 'processing' | 'completed' | 'failed';
  page?: number;
  page_size?: number;
}

export interface ScheduledReportFilters {
  service?: number;
  frequency?: 'daily' | 'weekly' | 'monthly';
  is_active?: boolean;
  page?: number;
  page_size?: number;
}

export interface ExportFilters {
  service?: number;
  export_type?: 'mentions' | 'analytics' | 'full';
  status?: 'pending' | 'processing' | 'completed' | 'failed';
  page?: number;
  page_size?: number;
}

export interface CreateReportData {
  service: number;
  title: string;
  report_type: 'service' | 'sentiment' | 'competitor' | 'custom';
  format: 'pdf' | 'csv' | 'json';
  date_from: string;
  date_to: string;
  parameters?: Record<string, unknown>;
}

export interface CreateScheduledReportData {
  service: number;
  name: string;
  report_type: 'service' | 'sentiment' | 'competitor' | 'custom';
  format: 'pdf' | 'csv' | 'json';
  frequency: 'daily' | 'weekly' | 'monthly';
  next_run: string;
  send_email?: boolean;
  email_recipients?: string[];
}

export interface CreateExportData {
  service: number;
  export_type: 'mentions' | 'analytics' | 'full';
  date_from: string;
  date_to: string;
  filters?: Record<string, unknown>;
}

class ReportServiceApi {
  /**
   * List reports
   */
  async listReports(filters?: ReportFilters): Promise<PaginatedResponse<Report>> {
    try {
      const queryString = buildQueryString(filters || {});
      const response = await apiClient.get<PaginatedResponse<Report>>(
        `/reports/reports/${queryString}`
      );
      return response.data;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  }
  
  /**
   * Get report details
   */
  async getReport(id: number): Promise<Report> {
    try {
      const response = await apiClient.get<Report>(`/reports/reports/${id}/`);
      return response.data;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  }
  
  /**
   * Create new report
   */
  async createReport(data: CreateReportData): Promise<Report> {
    try {
      const response = await apiClient.post<Report>('/reports/reports/', data);
      return response.data;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  }
  
  /**
   * Update report
   */
  async updateReport(id: number, data: Partial<CreateReportData>): Promise<Report> {
    try {
      const response = await apiClient.patch<Report>(`/reports/reports/${id}/`, data);
      return response.data;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  }
  
  /**
   * Delete report
   */
  async deleteReport(id: number): Promise<void> {
    try {
      await apiClient.delete(`/reports/reports/${id}/`);
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  }
  
  /**
   * Regenerate report
   */
  async regenerateReport(id: number): Promise<{ status: string }> {
    try {
      const response = await apiClient.post<{ status: string }>(
        `/reports/reports/${id}/regenerate/`
      );
      return response.data;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  }
  
  /**
   * Download report file
   */
  getReportDownloadUrl(report: Report): string | null {
    return report.file ? `${apiClient.defaults.baseURL}${report.file}` : null;
  }
  
  /**
   * List scheduled reports
   */
  async listScheduledReports(
    filters?: ScheduledReportFilters
  ): Promise<PaginatedResponse<ScheduledReport>> {
    try {
      const queryString = buildQueryString(filters || {});
      const response = await apiClient.get<PaginatedResponse<ScheduledReport>>(
        `/reports/scheduled/${queryString}`
      );
      return response.data;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  }
  
  /**
   * Get scheduled report details
   */
  async getScheduledReport(id: number): Promise<ScheduledReport> {
    try {
      const response = await apiClient.get<ScheduledReport>(`/reports/scheduled/${id}/`);
      return response.data;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  }
  
  /**
   * Create scheduled report
   */
  async createScheduledReport(data: CreateScheduledReportData): Promise<ScheduledReport> {
    try {
      const response = await apiClient.post<ScheduledReport>('/reports/scheduled/', data);
      return response.data;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  }
  
  /**
   * Update scheduled report
   */
  async updateScheduledReport(
    id: number,
    data: Partial<CreateScheduledReportData>
  ): Promise<ScheduledReport> {
    try {
      const response = await apiClient.patch<ScheduledReport>(
        `/reports/scheduled/${id}/`,
        data
      );
      return response.data;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  }
  
  /**
   * Delete scheduled report
   */
  async deleteScheduledReport(id: number): Promise<void> {
    try {
      await apiClient.delete(`/reports/scheduled/${id}/`);
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  }
  
  /**
   * Toggle scheduled report active status
   */
  async toggleScheduledReportActive(
    id: number
  ): Promise<{ is_active: boolean; status: string }> {
    try {
      const response = await apiClient.post<{ is_active: boolean; status: string }>(
        `/reports/scheduled/${id}/toggle_active/`
      );
      return response.data;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  }
  
  /**
   * List export requests
   */
  async listExports(filters?: ExportFilters): Promise<PaginatedResponse<ExportRequest>> {
    try {
      const queryString = buildQueryString(filters || {});
      const response = await apiClient.get<PaginatedResponse<ExportRequest>>(
        `/reports/exports/${queryString}`
      );
      return response.data;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  }
  
  /**
   * Get export request details
   */
  async getExport(id: number): Promise<ExportRequest> {
    try {
      const response = await apiClient.get<ExportRequest>(`/reports/exports/${id}/`);
      return response.data;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  }
  
  /**
   * Create export request
   */
  async createExport(data: CreateExportData): Promise<ExportRequest> {
    try {
      const response = await apiClient.post<ExportRequest>('/reports/exports/', data);
      return response.data;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  }
  
  /**
   * Get export download URL
   */
  async getExportDownloadUrl(id: number): Promise<{ download_url: string }> {
    try {
      const response = await apiClient.get<{ download_url: string }>(
        `/reports/exports/${id}/download/`
      );
      return response.data;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  }
  
  /**
   * Download export file directly
   */
  getExportFileUrl(exportRequest: ExportRequest): string | null {
    return exportRequest.file
      ? `${apiClient.defaults.baseURL}${exportRequest.file}`
      : null;
  }
}

export const reportService = new ReportServiceApi();
