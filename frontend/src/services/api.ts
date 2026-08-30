/**
 * CivicAI API Client Service
 */

import type {
  ComplaintAnalyzeRequest,
  ComplaintAnalyzeResponse,
  AnalyticsSummary,
  CategoryDistributionItem,
  PriorityDistributionItem,
  DepartmentWorkloadItem,
  ResolutionByCategoryItem,
  PaginatedComplaintsResponse,
  ComplaintRecord,
  ModelMetricsResponse
} from '../types';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

async function handleResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({ detail: response.statusText }));
    throw new Error(errorData.detail || `HTTP Error ${response.status}: ${response.statusText}`);
  }
  return response.json();
}

export const CivicApi = {
  // 1. Analyze Complaint
  analyzeComplaint: async (data: ComplaintAnalyzeRequest): Promise<ComplaintAnalyzeResponse> => {
    const response = await fetch(`${API_BASE_URL}/api/analyze`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return handleResponse<ComplaintAnalyzeResponse>(response);
  },

  // 2. Submit & Register Complaint
  submitComplaint: async (data: ComplaintAnalyzeRequest & { citizen_name?: string }): Promise<{
    message: string;
    complaint: ComplaintRecord;
    ai_analysis: ComplaintAnalyzeResponse;
  }> => {
    const response = await fetch(`${API_BASE_URL}/api/complaints`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return handleResponse(response);
  },

  // 3. Analytics Endpoints
  getAnalyticsSummary: async (): Promise<AnalyticsSummary> => {
    const response = await fetch(`${API_BASE_URL}/api/analytics/summary`);
    return handleResponse<AnalyticsSummary>(response);
  },

  getCategoriesDistribution: async (): Promise<CategoryDistributionItem[]> => {
    const response = await fetch(`${API_BASE_URL}/api/analytics/categories`);
    return handleResponse<CategoryDistributionItem[]>(response);
  },

  getPrioritiesDistribution: async (): Promise<PriorityDistributionItem[]> => {
    const response = await fetch(`${API_BASE_URL}/api/analytics/priorities`);
    return handleResponse<PriorityDistributionItem[]>(response);
  },

  getDepartmentWorkload: async (): Promise<DepartmentWorkloadItem[]> => {
    const response = await fetch(`${API_BASE_URL}/api/analytics/departments`);
    return handleResponse<DepartmentWorkloadItem[]>(response);
  },

  getResolutionByCategory: async (): Promise<ResolutionByCategoryItem[]> => {
    const response = await fetch(`${API_BASE_URL}/api/analytics/resolution-by-category`);
    return handleResponse<ResolutionByCategoryItem[]>(response);
  },

  getStatusDistribution: async (): Promise<{ status: string; count: number; percentage: number }[]> => {
    const response = await fetch(`${API_BASE_URL}/api/analytics/status`);
    return handleResponse(response);
  },

  getGeoDistribution: async (): Promise<{ state: string; count: number; critical_count: number; avg_severity: number }[]> => {
    const response = await fetch(`${API_BASE_URL}/api/analytics/geo`);
    return handleResponse(response);
  },

  getUrbanRuralBreakdown: async (): Promise<{ urban_rural: string; count: number; percentage: number; avg_severity: number }[]> => {
    const response = await fetch(`${API_BASE_URL}/api/analytics/urban-rural`);
    return handleResponse(response);
  },

  // 4. Complaints Explorer
  getComplaints: async (params: {
    page?: number;
    page_size?: number;
    search?: string;
    category?: string;
    subcategory?: string;
    priority?: string;
    department?: string;
    state?: string;
    status?: string;
    sort_by?: string;
    sort_order?: string;
  }): Promise<PaginatedComplaintsResponse> => {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([key, val]) => {
      if (val !== undefined && val !== null && val !== '') {
        query.append(key, String(val));
      }
    });

    const response = await fetch(`${API_BASE_URL}/api/complaints?${query.toString()}`);
    return handleResponse<PaginatedComplaintsResponse>(response);
  },

  getComplaintById: async (id: string): Promise<ComplaintRecord> => {
    const response = await fetch(`${API_BASE_URL}/api/complaints/${id}`);
    return handleResponse<ComplaintRecord>(response);
  },

  // 5. ML Models Diagnostics
  getModelMetrics: async (): Promise<ModelMetricsResponse> => {
    const response = await fetch(`${API_BASE_URL}/api/models/metrics`);
    return handleResponse<ModelMetricsResponse>(response);
  },

  // 6. Reference Taxonomies
  getCategoriesReference: async (): Promise<any[]> => {
    const response = await fetch(`${API_BASE_URL}/api/reference/categories`);
    return handleResponse<any[]>(response);
  },

  getDepartmentsReference: async (): Promise<any[]> => {
    const response = await fetch(`${API_BASE_URL}/api/reference/departments`);
    return handleResponse<any[]>(response);
  },
};
