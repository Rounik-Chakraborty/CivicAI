"""
Analytics & Civic Intelligence Routes
Provides aggregated statistics, KPIs, distributions, and demographic breakdowns.
"""

import os
import pandas as pd
from fastapi import APIRouter
from backend.api.schemas import AnalyticsSummaryResponse

BASE_DIR = os.path.dirname(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
DATA_DIR = os.path.join(BASE_DIR, "data")

router = APIRouter(prefix="/api/analytics", tags=["Analytics & Civic Intelligence"])

def get_complaints_df() -> pd.DataFrame:
    path = os.path.join(DATA_DIR, "complaints.csv")
    return pd.read_csv(path)

@router.get("/summary", response_model=AnalyticsSummaryResponse)
def get_analytics_summary():
    df = get_complaints_df()
    total = len(df)
    high_count = int((df["priority"] == "High").sum())
    crit_count = int((df["priority"] == "Critical").sum())
    resolved_count = int((df["status"] == "Resolved").sum())
    res_rate = round((resolved_count / total * 100) if total > 0 else 0.0, 1)
    avg_res_days = round(float(df["resolution_days"].mean()), 1)
    avg_severity = round(float(df["severity_score"].mean()), 1)
    safety_count = int((df["has_safety_risk"] == 1).sum())
    outage_count = int((df["has_service_outage"] == 1).sum())
    total_affected = int(df["affected_people_estimate"].sum())

    return {
        "total_complaints": total,
        "high_priority_count": high_count,
        "critical_priority_count": crit_count,
        "resolved_count": resolved_count,
        "resolution_rate": res_rate,
        "average_resolution_days": avg_res_days,
        "average_severity_score": avg_severity,
        "safety_risk_count": safety_count,
        "service_outage_count": outage_count,
        "total_affected_people": total_affected
    }

@router.get("/categories")
def get_category_distribution():
    df = get_complaints_df()
    counts = df["category"].value_counts().reset_index()
    counts.columns = ["category", "count"]
    total = len(df)
    counts["percentage"] = (counts["count"] / total * 100).round(1)
    return counts.to_dict(orient="records")

@router.get("/priorities")
def get_priority_distribution():
    df = get_complaints_df()
    order = ["Low", "Medium", "High", "Critical"]
    counts = df["priority"].value_counts()
    total = len(df)
    res = []
    for p in order:
        c = int(counts.get(p, 0))
        res.append({
            "priority": p,
            "count": c,
            "percentage": round((c / total * 100), 1)
        })
    return res

@router.get("/departments")
def get_department_workload():
    df = get_complaints_df()
    grouped = df.groupby("department").agg(
        total_complaints=("complaint_id", "count"),
        resolved_complaints=("status", lambda s: (s == "Resolved").sum()),
        avg_resolution_days=("resolution_days", lambda r: round(float(r.mean()), 1)),
        avg_severity=("severity_score", lambda s: round(float(s.mean()), 1))
    ).reset_index()
    return grouped.to_dict(orient="records")

@router.get("/resolution-by-category")
def get_resolution_by_category():
    df = get_complaints_df()
    grouped = df.groupby("category").agg(
        avg_resolution_days=("resolution_days", lambda r: round(float(r.mean()), 1)),
        min_resolution_days=("resolution_days", "min"),
        max_resolution_days=("resolution_days", "max"),
        count=("complaint_id", "count")
    ).reset_index().sort_values(by="avg_resolution_days", ascending=False)
    return grouped.to_dict(orient="records")

@router.get("/status")
def get_status_distribution():
    df = get_complaints_df()
    counts = df["status"].value_counts().reset_index()
    counts.columns = ["status", "count"]
    total = len(df)
    counts["percentage"] = (counts["count"] / total * 100).round(1)
    return counts.to_dict(orient="records")

@router.get("/geo")
def get_geographic_distribution():
    df = get_complaints_df()
    grouped = df.groupby(["state"]).agg(
        count=("complaint_id", "count"),
        critical_count=("priority", lambda p: (p == "Critical").sum()),
        avg_severity=("severity_score", lambda s: round(float(s.mean()), 1))
    ).reset_index().sort_values(by="count", ascending=False)
    return grouped.to_dict(orient="records")

@router.get("/urban-rural")
def get_urban_rural_breakdown():
    df = get_complaints_df()
    grouped = df.groupby("urban_rural").agg(
        count=("complaint_id", "count"),
        avg_severity=("severity_score", lambda s: round(float(s.mean()), 1)),
        safety_risks=("has_safety_risk", lambda r: int((r == 1).sum())),
        service_outages=("has_service_outage", lambda o: int((o == 1).sum()))
    ).reset_index()
    total = len(df)
    grouped["percentage"] = (grouped["count"] / total * 100).round(1)
    return grouped.to_dict(orient="records")
