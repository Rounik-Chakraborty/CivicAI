"""
Prediction & AI Analysis Route
Handles /api/analyze endpoint with confidence scores, priority, department, severity,
resolution timeframe, and semantic similarity search.
"""

from fastapi import APIRouter, HTTPException, status
from backend.api.schemas import ComplaintAnalyzeRequest, ComplaintAnalyzeResponse
from backend.ml.inference import pipeline

router = APIRouter(prefix="/api", tags=["AI Prediction & Analysis"])

@router.post("/analyze", response_model=ComplaintAnalyzeResponse)
def analyze_complaint(payload: ComplaintAnalyzeRequest):
    text = payload.complaint_text.strip()
    if len(text) < 5:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Complaint description is too short. Please provide at least 5 characters."
        )

    try:
        results = pipeline.analyze(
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
        return results
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Inference execution failed: {str(e)}"
        )
