"""
Complaints Explorer & Management Routes
Handles search, filtering, pagination, and complaint submission into the active repository.
"""

import os
import math
import pandas as pd
from typing import Optional
from fastapi import APIRouter, HTTPException, Query, status
from backend.api.schemas import PaginatedComplaintsResponse, ComplaintRecord, NewComplaintSubmission
from backend.ml.inference import pipeline

BASE_DIR = os.path.dirname(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
DATA_DIR = os.path.join(BASE_DIR, "data")
COMPLAINTS_FILE = os.path.join(DATA_DIR, "complaints.csv")

router = APIRouter(prefix="/api/complaints", tags=["Complaints Explorer & Management"])

def load_data() -> pd.DataFrame:
    if not os.path.exists(COMPLAINTS_FILE):
        raise HTTPException(status_code=500, detail="Complaints database file not found.")
    return pd.read_csv(COMPLAINTS_FILE)

@router.get("", response_model=PaginatedComplaintsResponse)
def list_complaints(
    page: int = Query(1, ge=1, description="Page number"),
    page_size: int = Query(15, ge=1, le=100, description="Items per page"),
    search: Optional[str] = Query(None, description="Keyword search in complaint text or ID"),
    category: Optional[str] = Query(None, description="Filter by Category"),
    subcategory: Optional[str] = Query(None, description="Filter by Subcategory"),
    priority: Optional[str] = Query(None, description="Filter by Priority"),
    department: Optional[str] = Query(None, description="Filter by Department"),
    state: Optional[str] = Query(None, description="Filter by State"),
    status_filter: Optional[str] = Query(None, alias="status", description="Filter by Status"),
    sort_by: Optional[str] = Query("complaint_id", description="Field to sort by"),
    sort_order: Optional[str] = Query("desc", description="'asc' or 'desc'")
):
    df = load_data()

    # Search filter
    if search and search.strip():
        q = search.strip().lower()
        mask = (
            df["complaint_text"].str.lower().str.contains(q, na=False) |
            df["complaint_id"].str.lower().str.contains(q, na=False) |
            df["district"].str.lower().str.contains(q, na=False)
        )
        df = df[mask]

    # Categorical filters
    if category:
        df = df[df["category"] == category]
    if subcategory:
        df = df[df["subcategory"] == subcategory]
    if priority:
        df = df[df["priority"] == priority]
    if department:
        df = df[df["department"] == department]
    if state:
        df = df[df["state"] == state]
    if status_filter:
        df = df[df["status"] == status_filter]

    # Sorting
    if sort_by in df.columns:
        ascending = (sort_order.lower() == "asc")
        df = df.sort_values(by=sort_by, ascending=ascending)

    total_records = len(df)
    total_pages = max(1, math.ceil(total_records / page_size))
    
    start_idx = (page - 1) * page_size
    end_idx = start_idx + page_size
    
    sliced = df.iloc[start_idx:end_idx].fillna("")
    records = sliced.to_dict(orient="records")

    return {
        "total": total_records,
        "page": page,
        "page_size": page_size,
        "total_pages": total_pages,
        "complaints": records
    }

@router.get("/{complaint_id}", response_model=ComplaintRecord)
def get_complaint_by_id(complaint_id: str):
    df = load_data()
    match = df[df["complaint_id"].str.upper() == complaint_id.strip().upper()]
    if match.empty:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Complaint with ID '{complaint_id}' not found."
        )
    return match.iloc[0].to_dict()

@router.post("", status_code=status.HTTP_201_CREATED)
def submit_and_register_complaint(payload: NewComplaintSubmission):
    text = payload.complaint_text.strip()
    if len(text) < 5:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Complaint description is too short."
        )

    # Run AI analysis
    ai_res = pipeline.analyze(
        complaint_text=text,
        state=payload.state,
        district=payload.district,
        location_type=payload.location_type,
        urban_rural=payload.urban_rural,
        affected_people_estimate=payload.affected_people_estimate,
        days_reported=payload.days_reported,
        has_safety_risk=payload.has_safety_risk,
        has_service_outage=payload.has_service_outage
    )

    df = load_data()
    new_id = f"CIVIC-2026-{len(df) + 1:05d}"
    
    new_row = {
        "complaint_id": new_id,
        "complaint_text": text,
        "category": ai_res["category"],
        "subcategory": ai_res["subcategory"],
        "department": ai_res["department"],
        "priority": ai_res["priority"],
        "severity_score": ai_res["severity_score"],
        "location_type": payload.location_type or "Residential Area",
        "state": payload.state or "Delhi",
        "district": payload.district or "Central Delhi",
        "urban_rural": payload.urban_rural or "Urban",
        "days_reported": payload.days_reported or 1,
        "affected_people_estimate": payload.affected_people_estimate or 50,
        "has_safety_risk": 1 if payload.has_safety_risk else 0,
        "has_service_outage": 1 if payload.has_service_outage else 0,
        "resolution_days": ai_res["estimated_resolution_days"],
        "status": "In Progress",
        "data_source": "synthetic"
    }

    # Append to CSV
    new_df = pd.concat([df, pd.DataFrame([new_row])], ignore_index=True)
    new_df.to_csv(COMPLAINTS_FILE, index=False)

    return {
        "message": "Complaint successfully registered with AI triage.",
        "complaint": new_row,
        "ai_analysis": ai_res
    }
