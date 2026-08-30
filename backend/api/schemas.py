"""
Pydantic Schemas for CivicAI REST API
"""

from typing import List, Optional, Dict, Any
from pydantic import BaseModel, Field

class ComplaintAnalyzeRequest(BaseModel):
    complaint_text: str = Field(..., min_length=5, description="Citizen grievance complaint description in natural language")
    state: Optional[str] = Field("Delhi", description="State or Union Territory")
    district: Optional[str] = Field("Central Delhi", description="District or Municipal Zone")
    location_type: Optional[str] = Field("Residential Area", description="Location type")
    urban_rural: Optional[str] = Field("Urban", description="Urban, Semi-Urban, or Rural")
    affected_people_estimate: Optional[int] = Field(100, ge=1, le=500000, description="Estimated number of affected residents")
    days_reported: Optional[int] = Field(3, ge=0, le=365, description="Number of days the problem has persisted")
    has_safety_risk: Optional[bool] = Field(False, description="Whether the issue poses direct safety hazard")
    has_service_outage: Optional[bool] = Field(False, description="Whether the issue causes complete service disruption")

class SimilarComplaintItem(BaseModel):
    complaint_id: str
    complaint_text: str
    category: str
    subcategory: str
    department: str
    priority: str
    severity_score: float
    resolution_days: int
    status: str
    state: str
    district: str
    similarity_score: float

class ComplaintAnalyzeResponse(BaseModel):
    category: str
    category_confidence: float
    subcategory: str
    subcategory_confidence: float
    priority: str
    priority_confidence: float
    department: str
    severity_score: float
    estimated_resolution_days: int
    resolution_range: str
    explanation: str
    similar_complaints: List[SimilarComplaintItem]

class NewComplaintSubmission(ComplaintAnalyzeRequest):
    citizen_name: Optional[str] = "Anonymous Citizen"
    contact_phone: Optional[str] = None
    contact_email: Optional[str] = None

class ComplaintRecord(BaseModel):
    complaint_id: str
    complaint_text: str
    category: str
    subcategory: str
    department: str
    priority: str
    severity_score: float
    location_type: str
    state: str
    district: str
    urban_rural: str
    days_reported: int
    affected_people_estimate: int
    has_safety_risk: int
    has_service_outage: int
    resolution_days: int
    status: str
    data_source: str

class PaginatedComplaintsResponse(BaseModel):
    total: int
    page: int
    page_size: int
    total_pages: int
    complaints: List[ComplaintRecord]

class AnalyticsSummaryResponse(BaseModel):
    total_complaints: int
    high_priority_count: int
    critical_priority_count: int
    resolved_count: int
    resolution_rate: float
    average_resolution_days: float
    average_severity_score: float
    safety_risk_count: int
    service_outage_count: int
    total_affected_people: int
