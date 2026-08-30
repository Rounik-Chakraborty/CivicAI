"""
CivicAI FastAPI Application
Intelligent Government Grievance & Resolution Platform Backend
"""

import sys
import os
from contextlib import asynccontextmanager
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

# Add project root to sys.path
BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
if BASE_DIR not in sys.path:
    sys.path.insert(0, BASE_DIR)

from backend.ml.inference import pipeline
from backend.api.routes import prediction, analytics, complaints, models, reference

@asynccontextmanager
async def lifespan(app: FastAPI):
    print("[INIT] Starting CivicAI Backend & Loading AI/ML Models...")
    pipeline.load()
    print("[READY] CivicAI AI Inference Pipeline is active.")
    yield
    print("[SHUTDOWN] CivicAI Backend stopping.")

app = FastAPI(
    title="CivicAI: Intelligent Government Grievance & Resolution System",
    description="AI-powered civic complaint categorization, priority assessment, department routing, severity scoring, and semantic similarity.",
    version="2.0.0",
    lifespan=lifespan
)

# CORS Middleware configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount API Routers
app.include_router(prediction.router)
app.include_router(analytics.router)
app.include_router(complaints.router)
app.include_router(models.router)
app.include_router(reference.router)

@app.get("/api/health", tags=["System Health"])
def health_check():
    return {
        "status": "healthy",
        "service": "CivicAI Intelligent Resolution Platform",
        "models_loaded": pipeline.loaded,
        "dataset_version": "V2 Synthetic"
    }

@app.get("/", tags=["Root"])
def root_endpoint():
    return {
        "app": "CivicAI Backend",
        "status": "online",
        "docs_url": "/docs",
        "disclaimer": "This project uses synthetic data created for educational and portfolio purposes. The records do not represent real citizen complaints or official government data."
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("backend.main:app", host="0.0.0.0", port=8000, reload=True)
