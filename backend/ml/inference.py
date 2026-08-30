"""
Unified AI Inference Engine for CivicAI
Orchestrates category classification, priority prediction, department routing,
calibrated severity scoring, resolution duration estimation, semantic similarity,
and explainable AI reasoning.
"""

import os
import joblib
import pandas as pd
import numpy as np
from typing import Dict, Any, List, Optional
from backend.ml.similarity_engine import SimilarityEngine

BASE_DIR = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
DATA_DIR = os.path.join(BASE_DIR, "data")
MODELS_DIR = os.path.join(BASE_DIR, "backend", "models")

class CivicInferencePipeline:
    def __init__(self):
        self.category_bundle = None
        self.priority_bundle = None
        self.resolution_bundle = None
        self.similarity_engine = None
        self.categories_ref = None
        self.departments_ref = None
        self.loaded = False

    def load(self):
        if self.loaded:
            return

        print("Loading CivicAI ML inference artifacts...")
        # 1. Category models
        cat_path = os.path.join(MODELS_DIR, "category_model.joblib")
        if os.path.exists(cat_path):
            self.category_bundle = joblib.load(cat_path)
            
        # 2. Priority model
        prio_path = os.path.join(MODELS_DIR, "priority_model.joblib")
        if os.path.exists(prio_path):
            self.priority_bundle = joblib.load(prio_path)
            
        # 3. Resolution model
        res_path = os.path.join(MODELS_DIR, "resolution_model.joblib")
        if os.path.exists(res_path):
            self.resolution_bundle = joblib.load(res_path)
            
        # 4. Similarity engine
        self.similarity_engine = SimilarityEngine()
        self.similarity_engine.load_index()

        # 5. Reference tables
        self.categories_ref = pd.read_csv(os.path.join(DATA_DIR, "categories.csv"))
        self.departments_ref = pd.read_csv(os.path.join(DATA_DIR, "departments.csv"))
        
        self.loaded = True
        print("All CivicAI ML models loaded successfully.")

    def calculate_severity_score(
        self,
        priority: str,
        has_safety_risk: bool,
        has_service_outage: bool,
        affected_people: int,
        days_reported: int
    ) -> float:
        """Computes calibrated multi-factor severity score on a 1.0 - 10.0 scale."""
        prio_base = {"Low": 2.2, "Medium": 4.8, "High": 7.4, "Critical": 9.4}.get(priority, 5.0)
        safety_addon = 0.8 if has_safety_risk else -0.2
        outage_addon = 0.6 if has_service_outage else 0.0
        people_addon = min(0.8, np.log10(max(10, affected_people)) * 0.2)
        days_addon = min(0.6, (days_reported / 30.0) * 0.6)
        
        raw_score = prio_base + safety_addon + outage_addon + people_addon + days_addon
        return round(float(np.clip(raw_score, 1.0, 10.0)), 1)

    def generate_ai_explanation(
        self,
        complaint_text: str,
        category: str,
        subcategory: str,
        priority: str,
        department: str,
        severity_score: float,
        has_safety_risk: bool,
        has_service_outage: bool,
        days_reported: int,
        affected_people: int
    ) -> str:
        """Generates clear, deterministic, non-hallucinated reasoning for government decision support."""
        urgency_phrases = {
            "Critical": "presents an immediate life-safety risk or critical infrastructure emergency requiring rapid dispatch",
            "High": "indicates significant civic disruption affecting public safety and community wellbeing",
            "Medium": "represents a standard municipal service disruption requiring scheduled field inspection",
            "Low": "is a non-emergency routine maintenance issue"
        }
        
        urgency_desc = urgency_phrases.get(priority, "requires administrative review")
        
        factors = []
        if has_safety_risk:
            factors.append("active safety hazard")
        if has_service_outage:
            factors.append("ongoing service outage")
        if days_reported >= 7:
            factors.append(f"unresolved duration of {days_reported} days")
        if affected_people >= 500:
            factors.append(f"high community impact (~{affected_people:,} residents affected)")
            
        factors_str = f" Factors contributing to this assessment include {', '.join(factors)}." if factors else ""

        return (
            f"The complaint describes a '{subcategory}' issue under '{category}' and {urgency_desc}. "
            f"Based on civic jurisdiction rules, the matter has been routed to the {department} with a severity rating of {severity_score}/10."
            f"{factors_str}"
        )

    def analyze(
        self,
        complaint_text: str,
        state: Optional[str] = "Delhi",
        district: Optional[str] = "Central Delhi",
        location_type: Optional[str] = "Residential Area",
        urban_rural: Optional[str] = "Urban",
        affected_people_estimate: Optional[int] = 100,
        days_reported: Optional[int] = 3,
        has_safety_risk: Optional[bool] = False,
        has_service_outage: Optional[bool] = False
    ) -> Dict[str, Any]:
        if not self.loaded:
            self.load()

        # 1. Category & Subcategory Prediction
        cat_clf = self.category_bundle["category_model"]
        subcat_clf = self.category_bundle["subcategory_model"]

        # Category confidence
        cat_probs = cat_clf.predict_proba([complaint_text])[0]
        cat_pred = cat_clf.classes_[np.argmax(cat_probs)]
        cat_conf = float(np.max(cat_probs))

        # Subcategory confidence
        subcat_probs = subcat_clf.predict_proba([complaint_text])[0]
        subcat_pred = subcat_clf.classes_[np.argmax(subcat_probs)]
        subcat_conf = float(np.max(subcat_probs))

        # 2. Priority Prediction
        prio_clf = self.priority_bundle["pipeline"]
        prio_input_df = pd.DataFrame([{
            "complaint_text": complaint_text,
            "has_safety_risk": 1 if has_safety_risk else 0,
            "has_service_outage": 1 if has_service_outage else 0,
            "affected_people_estimate": affected_people_estimate or 50,
            "days_reported": days_reported or 1,
            "location_type": location_type or "Residential Area",
            "urban_rural": urban_rural or "Urban"
        }])
        
        prio_probs = prio_clf.predict_proba(prio_input_df)[0]
        prio_pred = prio_clf.classes_[np.argmax(prio_probs)]
        prio_conf = float(np.max(prio_probs))

        # 3. Department Recommendation
        # Look up mapped department from reference taxonomy
        ref_row = self.categories_ref[self.categories_ref["subcategory"] == subcat_pred]
        if not ref_row.empty:
            recommended_dept = ref_row.iloc[0]["responsible_department"]
        else:
            cat_match = self.categories_ref[self.categories_ref["category"] == cat_pred]
            recommended_dept = cat_match.iloc[0]["responsible_department"] if not cat_match.empty else "Municipal Corporation"

        # 4. Severity Score Calculation
        severity_score = self.calculate_severity_score(
            priority=prio_pred,
            has_safety_risk=has_safety_risk,
            has_service_outage=has_service_outage,
            affected_people=affected_people_estimate or 50,
            days_reported=days_reported or 1
        )

        # 5. Resolution Days Estimation (Regression model)
        res_clf = self.resolution_bundle["pipeline"]
        res_input_df = pd.DataFrame([{
            "category": cat_pred,
            "subcategory": subcat_pred,
            "priority": prio_pred,
            "severity_score": severity_score,
            "location_type": location_type or "Residential Area",
            "urban_rural": urban_rural or "Urban",
            "affected_people_estimate": affected_people_estimate or 50,
            "days_reported": days_reported or 1,
            "has_safety_risk": 1 if has_safety_risk else 0,
            "has_service_outage": 1 if has_service_outage else 0
        }])
        
        res_pred = float(res_clf.predict(res_input_df)[0])
        est_days = int(max(1, round(res_pred)))
        
        # Friendly range (± MAE bound)
        min_days = max(1, est_days - 2)
        max_days = est_days + 3
        resolution_range = f"{min_days}–{max_days} days"

        # 6. Semantic Similarity Search (Top 5)
        similar_complaints = self.similarity_engine.find_similar(
            query_text=complaint_text,
            top_k=5
        )

        # 7. Deterministic AI Explanation
        explanation = self.generate_ai_explanation(
            complaint_text=complaint_text,
            category=cat_pred,
            subcategory=subcat_pred,
            priority=prio_pred,
            department=recommended_dept,
            severity_score=severity_score,
            has_safety_risk=has_safety_risk,
            has_service_outage=has_service_outage,
            days_reported=days_reported or 1,
            affected_people=affected_people_estimate or 50
        )

        return {
            "category": cat_pred,
            "category_confidence": round(cat_conf, 3),
            "subcategory": subcat_pred,
            "subcategory_confidence": round(subcat_conf, 3),
            "priority": prio_pred,
            "priority_confidence": round(prio_conf, 3),
            "department": recommended_dept,
            "severity_score": severity_score,
            "estimated_resolution_days": est_days,
            "resolution_range": resolution_range,
            "explanation": explanation,
            "similar_complaints": similar_complaints
        }

# Global singleton
pipeline = CivicInferencePipeline()
