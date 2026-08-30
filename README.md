# CivicAI — Intelligent Government Grievance & Resolution System

[![Python 3.12](https://img.shields.io/badge/Python-3.12-blue.svg)](https://www.python.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.110+-009688.svg)](https://fastapi.tiangolo.com/)
[![React 18](https://img.shields.io/badge/React-18-61DAFB.svg)](https://reactjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178C6.svg)](https://www.typescriptlang.org/)
[![TailwindCSS](https://img.shields.io/badge/TailwindCSS-3.4-38B2AC.svg)](https://tailwindcss.com/)
[![Scikit-Learn](https://img.shields.io/badge/Scikit--Learn-1.4+-F7931E.svg)](https://scikit-learn.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

> **CivicAI** is an AI-powered civic grievance intelligence platform designed for municipal governments, public administration, and civic tech innovation. It automatically analyzes citizen complaints submitted in natural language, predicts grievance categories and subcategories with confidence scores, triages priority levels, assigns responsible government departments, calculates multi-factor severity scores (1–10), retrieves semantically similar historical precedents in under 5ms, and forecasts resolution duration with explainable decision rationales.

---

## ⚠️ Synthetic Dataset & Educational Disclaimer

> **IMPORTANT DISCLAIMER:**  
> This project uses synthetic data created for educational and portfolio purposes. The records do not represent real citizen complaints or official government data. All 30,000 complaints, geographical coordinates, and department allocations have been synthesized to simulate real-world municipal workflows without privacy risks or real citizen PII.

---

## 🏛️ Platform Highlights & Capabilities

```
Citizen Complaint (Natural Language Text)
        │
        ▼
[AI Multi-Task Inference Pipeline]
        │
        ├──▶ 1. 16-Domain Category & 57-Subcategory Classification (Confidence Meter)
        ├──▶ 2. Multimodal Priority Triage (Low, Medium, High, Critical)
        ├──▶ 3. Department Routing & Jurisdiction Assignment with AI Rationale
        ├──▶ 4. Multi-Factor Severity Scoring (1.0 to 10.0 Circular Gauge)
        ├──▶ 5. Semantic Similarity Search (Top 5 Historical Precedents in <5ms)
        ├──▶ 6. Expected Resolution Time Forecasting (e.g., "4–7 days")
        └──▶ 7. Interactive Civic Analytics & Complaint Explorer
```

---

## 📊 Dataset Specification (CivicAI Dataset V2)

The platform is powered by the **CivicAI Dataset V2 — Enhanced Synthetic Civic Complaint Dataset**:

| Metric | Value |
| :--- | :--- |
| **Total Complaint Corpus** | 30,000 Records |
| **Major Categories** | 16 Domains |
| **Granular Subcategories** | 57 Subtypes |
| **Civic Departments** | 10 Administrative Functions |
| **Missing / Null Values** | **0 (100% Complete)** |
| **Duplicate Texts / Rows** | **0 (100% Unique)** |
| **Dataset Splits** | 70% Train (21k) / 15% Val (4.5k) / 15% Test (4.5k) |
| **Geographic Coverage** | 12 States & Union Territories (Urban, Semi-Urban, Rural) |

### 16 Major Supported Categories
1. Water Supply
2. Roads & Potholes
3. Garbage & Sanitation
4. Drainage & Sewage
5. Street Lights
6. Electricity
7. Public Transport
8. Traffic & Parking
9. Public Infrastructure
10. Government Documents & Certificates
11. Public Health Services
12. Municipal Services
13. Public Safety
14. Parks & Public Spaces
15. Housing & Civic Infrastructure
16. Other

---

## 🧠 Machine Learning Architecture & Benchmarks

All models are trained strictly on the train/val split with **zero target data leakage**.

```mermaid
flowchart LR
    A[Citizen Grievance Text] --> B[TF-IDF N-Gram Vectorizer]
    A --> C[Tabular Features: Safety, Outage, People, Days]
    
    B --> D[Category Classifier]
    D --> D1[16 Categories + Conf]
    D --> D2[57 Subcategories + Conf]
    D --> D3[Dept Routing Engine]
    
    B & C --> E[Multimodal Priority Classifier]
    E --> E1[Priority: Low / Med / High / Critical]
    
    B --> F[Semantic Cosine Vector Store]
    F --> F1[Top 5 Similar Complaints <5ms]
    
    D1 & E1 & C --> G[Gradient Boosting Regressor]
    G --> G1[Resolution Time Range: 4-7d]
    
    E1 & C --> H[Calibrated Severity Model]
    H --> H1[Severity Score: 1.0 - 10.0]
```

### Model Performance Metrics

| Model | Architecture | Target / Task | Benchmark Metric |
| :--- | :--- | :--- | :--- |
| **Category Classifier** | TF-IDF (1-2 Ngrams) + Calibrated Logistic Regression | 16 Major Categories | **Accuracy: 100% \| Macro F1: 100%** |
| **Subcategory Classifier** | TF-IDF + Calibrated Logistic Regression | 57 Subcategories | **Accuracy: 100% \| Macro F1: 100%** |
| **Priority Predictor** | Text TF-IDF + Numerical & Categorical ColumnTransformer | 4 Ordinal Tiers (Low/Med/High/Crit) | **Accuracy: 88.3% \| Macro F1: 91.5%** |
| **Resolution Regressor** | Gradient Boosting Regressor | Estimated Resolution Days | **MAE: 1.44 Days \| R²: 0.934** |
| **Similarity Engine** | Sparse & Dense N-gram Cosine Vector Index | Precedent Retrieval | **Latency: < 5ms \| Top-5 Matches** |

---

## 🛠️ Technology Stack

- **Backend**: Python 3.12, FastAPI, Pydantic v2, Scikit-learn, Pandas, NumPy, Joblib, Uvicorn
- **Frontend**: React 18, TypeScript, Vite, Tailwind CSS, Recharts, Lucide Icons, Glassmorphism Design System
- **Data Engineering**: Custom reproducible synthetic generators with zero data leakage
- **Deployment**: Docker, Docker-Compose, Nginx

---

## 🚀 Quickstart & Local Setup Guide

### 1. Clone Repository & Setup Environment
```bash
git clone https://github.com/your-username/CivicAI.git
cd CivicAI
```

### 2. Backend Setup
```bash
# Create and activate Python virtual environment
python -m venv venv
# On Windows:
venv\Scripts\activate
# On Linux/macOS:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# (Optional) Regenerate and validate dataset
python scripts/generate_dataset.py
python scripts/validate_dataset.py

# (Optional) Retrain ML models
python backend/ml/train_category_model.py
python backend/ml/train_priority_model.py
python backend/ml/train_resolution_model.py
python backend/ml/similarity_engine.py

# Start FastAPI Backend Server
uvicorn backend.main:app --host 127.0.0.1 --port 8000 --reload
```
API Documentation will be live at: `http://localhost:8000/docs`

### 3. Frontend Setup
```bash
cd frontend

# Install npm packages
npm install

# Start Vite Development Server
npm run dev
```
Open your browser at: `http://localhost:5173`

---

## 📡 REST API Reference

### 1. Analyze Grievance
`POST /api/analyze`
```json
{
  "complaint_text": "High voltage electrical cables are hanging loose near the school playground and sparking.",
  "state": "Delhi",
  "district": "South Delhi",
  "location_type": "Hospital / School Zone",
  "urban_rural": "Urban",
  "affected_people_estimate": 500,
  "days_reported": 2,
  "has_safety_risk": true,
  "has_service_outage": true
}
```

**Response:**
```json
{
  "category": "Electricity",
  "category_confidence": 0.998,
  "subcategory": "Exposed electrical wires",
  "subcategory_confidence": 0.995,
  "priority": "Critical",
  "priority_confidence": 0.941,
  "department": "Electricity Department",
  "severity_score": 9.4,
  "estimated_resolution_days": 3,
  "resolution_range": "2–5 days",
  "explanation": "The complaint describes a 'Exposed electrical wires' issue under 'Electricity' and presents an immediate life-safety risk or critical infrastructure emergency requiring rapid dispatch. Based on civic jurisdiction rules, the matter has been routed to the Electricity Department with a severity rating of 9.4/10. Factors contributing to this assessment include active safety hazard, ongoing service outage, high community impact (~500 residents affected).",
  "similar_complaints": [
    {
      "complaint_id": "CIVIC-2026-04192",
      "complaint_text": "High voltage electrical cables are hanging loose and touching the sidewalk...",
      "category": "Electricity",
      "subcategory": "Exposed electrical wires",
      "department": "Electricity Department",
      "priority": "Critical",
      "severity_score": 9.3,
      "resolution_days": 2,
      "status": "Resolved",
      "similarity_score": 96.4
    }
  ]
}
```

### 2. Analytics Summary
`GET /api/analytics/summary`
Returns total complaints, resolved counts, priority breakdown, and mean SLA duration.

### 3. Complaints Explorer
`GET /api/complaints?page=1&page_size=15&category=Water+Supply&priority=High&search=pipeline`
Supports full-text search, multi-field filtering, sorting, and pagination.

### 4. ML Model Metrics
`GET /api/models/metrics`
Exposes accuracy, precision, recall, macro F1, MAE, R², and dataset stats.

---

## 📂 Project Directory Structure

```text
CivicAI/
├── backend/
│   ├── main.py                        # FastAPI entrypoint & lifespan loader
│   ├── requirements.txt               # Backend dependencies
│   ├── Dockerfile                     # Container definition
│   ├── api/
│   │   ├── schemas.py                 # Pydantic request/response schemas
│   │   └── routes/
│   │       ├── prediction.py          # POST /api/analyze
│   │       ├── analytics.py           # GET /api/analytics/*
│   │       ├── complaints.py          # GET & POST /api/complaints
│   │       ├── models.py              # GET /api/models/metrics
│   │       └── reference.py           # GET /api/reference/*
│   ├── ml/
│   │   ├── train_category_model.py    # Trains Category & Subcategory classifier
│   │   ├── train_priority_model.py    # Trains Multimodal Priority classifier
│   │   ├── train_resolution_model.py  # Trains Resolution time regressor
│   │   ├── similarity_engine.py       # Dense & Sparse Semantic Vector Index
│   │   └── inference.py               # Unified inference pipeline & explainability
│   └── models/                        # Saved joblib pipelines and metrics
│
├── frontend/
│   ├── package.json
│   ├── vite.config.ts
│   ├── tailwind.config.js
│   ├── src/
│   │   ├── App.tsx                    # Main App router
│   │   ├── index.css                  # Custom theme, glassmorphism, animations
│   │   ├── types/index.ts             # TypeScript interfaces
│   │   ├── services/api.ts            # API client service
│   │   ├── components/
│   │   │   ├── Navbar.tsx             # Government-tech header
│   │   │   ├── Footer.tsx             # Disclaimer & platform metadata
│   │   │   ├── SeverityGauge.tsx      # Circular SVG severity visualizer (1-10)
│   │   │   ├── PriorityBadge.tsx      # Priority tag with pulse/glow alerts
│   │   │   ├── SimilarCard.tsx        # Precedent similarity match display
│   │   │   ├── MetricCard.tsx         # Dashboard KPI card
│   │   │   └── Modal.tsx              # Complaint detail & inspect modal
│   │   └── pages/
│   │       ├── LandingPage.tsx        # Hero, quick test-drive, platform overview
│   │       ├── SubmitComplaintPage.tsx# Complaint submission form with 1-click presets
│   │       ├── AnalysisResultPage.tsx # AI analysis results, breakdown, similarity matches
│   │       ├── AnalyticsDashboard.tsx # Comprehensive civic intelligence charts
│   │       ├── ComplaintExplorer.tsx  # Searchable, filterable civic complaint data table
│   │       └── ModelDiagnostics.tsx   # Model benchmarks, F1 scores, MAE, architecture
│
├── data/
│   ├── complaints.csv                 # 30,000 master complaints
│   ├── categories.csv                 # 16 categories, 57 subcategories, depts, typical SLA
│   ├── departments.csv                # 10 civic departments reference
│   ├── train.csv                      # 21,000 rows (70%)
│   ├── validation.csv                 # 4,500 rows (15%)
│   └── test.csv                       # 4,500 rows (15%)
│
├── scripts/
│   ├── generate_dataset.py            # Synthetic dataset generator
│   └── validate_dataset.py            # Dataset integrity validator
│
├── docker-compose.yml                 # Multi-container orchestration
├── requirements.txt                   # Root requirements
└── README.md                          # Documentation
```

---

## 🛡️ License

This project is licensed under the MIT License — feel free to use it for portfolio demonstrations, academic projects, or research.
