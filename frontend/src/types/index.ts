export interface ComplaintAnalyzeRequest {
  complaint_text: string;
  state?: string;
  district?: string;
  location_type?: string;
  urban_rural?: string;
  affected_people_estimate?: number;
  days_reported?: number;
  has_safety_risk?: boolean;
  has_service_outage?: boolean;
}

export interface SimilarComplaintItem {
  complaint_id: string;
  complaint_text: string;
  category: string;
  subcategory: string;
  department: string;
  priority: 'Low' | 'Medium' | 'High' | 'Critical';
  severity_score: number;
  resolution_days: number;
  status: string;
  state: string;
  district: string;
  similarity_score: number;
}

export interface ComplaintAnalyzeResponse {
  category: string;
  category_confidence: number;
  subcategory: string;
  subcategory_confidence: number;
  priority: 'Low' | 'Medium' | 'High' | 'Critical';
  priority_confidence: number;
  department: string;
  severity_score: number;
  estimated_resolution_days: number;
  resolution_range: string;
  explanation: string;
  similar_complaints: SimilarComplaintItem[];
}

export interface ComplaintRecord {
  complaint_id: string;
  complaint_text: string;
  category: string;
  subcategory: string;
  department: string;
  priority: 'Low' | 'Medium' | 'High' | 'Critical';
  severity_score: number;
  location_type: string;
  state: string;
  district: string;
  urban_rural: string;
  days_reported: number;
  affected_people_estimate: number;
  has_safety_risk: number;
  has_service_outage: number;
  resolution_days: number;
  status: string;
  data_source: string;
}

export interface PaginatedComplaintsResponse {
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
  complaints: ComplaintRecord[];
}

export interface AnalyticsSummary {
  total_complaints: number;
  high_priority_count: number;
  critical_priority_count: number;
  resolved_count: number;
  resolution_rate: number;
  average_resolution_days: number;
  average_severity_score: number;
  safety_risk_count: number;
  service_outage_count: number;
  total_affected_people: number;
}

export interface CategoryDistributionItem {
  category: string;
  count: number;
  percentage: number;
}

export interface PriorityDistributionItem {
  priority: string;
  count: number;
  percentage: number;
}

export interface DepartmentWorkloadItem {
  department: string;
  total_complaints: number;
  resolved_complaints: number;
  avg_resolution_days: number;
  avg_severity: number;
}

export interface ResolutionByCategoryItem {
  category: string;
  avg_resolution_days: number;
  min_resolution_days: number;
  max_resolution_days: number;
  count: number;
}

export interface ModelMetricsResponse {
  models: {
    category_classifier: {
      name: string;
      task: string;
      accuracy: number;
      macro_f1: number;
      precision: number;
      recall: number;
      classes: string[];
      confusion_matrix: number[][];
      subcategory_accuracy: number;
      subcategory_macro_f1: number;
    };
    priority_predictor: {
      name: string;
      task: string;
      accuracy: number;
      macro_f1: number;
      precision: number;
      recall: number;
      classes: string[];
      confusion_matrix: number[][];
      classification_report: Record<string, any>;
    };
    resolution_regressor: {
      name: string;
      task: string;
      mae: number;
      rmse: number;
      r2: number;
      feature_columns: string[];
    };
    similarity_engine: {
      name: string;
      task: string;
      corpus_size: number;
      top_k: number;
    };
  };
  dataset_info: {
    name: string;
    total_records: number;
    train_records: number;
    val_records: number;
    test_records: number;
    categories_count: number;
    subcategories_count: number;
    departments_count: number;
    missing_values: number;
    duplicate_texts: number;
    disclaimer: string;
  };
}
