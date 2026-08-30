"""
Reference Taxonomy Routes
Provides categories, subcategories, and department metadata.
"""

import os
import pandas as pd
from fastapi import APIRouter

BASE_DIR = os.path.dirname(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
DATA_DIR = os.path.join(BASE_DIR, "data")

router = APIRouter(prefix="/api/reference", tags=["Reference Taxonomies"])

@router.get("/categories")
def get_categories_reference():
    df = pd.read_csv(os.path.join(DATA_DIR, "categories.csv"))
    return df.to_dict(orient="records")

@router.get("/departments")
def get_departments_reference():
    df = pd.read_csv(os.path.join(DATA_DIR, "departments.csv"))
    return df.to_dict(orient="records")
