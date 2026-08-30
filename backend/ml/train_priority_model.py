"""
Priority Prediction Model Trainer
Trains a multimodal pipeline (Text TF-IDF + Tabular features: safety, outage, affected people, duration, location)
to classify complaint priority into Low, Medium, High, Critical with confidence scores.
"""

import os
import json
import joblib
import pandas as pd
import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.preprocessing import OneHotEncoder, StandardScaler
from sklearn.compose import ColumnTransformer
from sklearn.pipeline import Pipeline
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import accuracy_score, precision_recall_fscore_support, classification_report, confusion_matrix

BASE_DIR = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
DATA_DIR = os.path.join(BASE_DIR, "data")
MODELS_DIR = os.path.join(BASE_DIR, "backend", "models")
os.makedirs(MODELS_DIR, exist_ok=True)

def train_priority_model():
    print("Loading train and test splits for priority model...")
    train_df = pd.read_csv(os.path.join(DATA_DIR, "train.csv"))
    test_df = pd.read_csv(os.path.join(DATA_DIR, "test.csv"))
    
    # Feature columns (strictly without target leaks like resolution_days or severity_score)
    feature_cols = [
        "complaint_text",
        "has_safety_risk",
        "has_service_outage",
        "affected_people_estimate",
        "days_reported",
        "location_type",
        "urban_rural"
    ]
    
    X_train = train_df[feature_cols]
    y_train = train_df["priority"]
    
    X_test = test_df[feature_cols]
    y_test = test_df["priority"]
    
    # Build preprocessor
    preprocessor = ColumnTransformer(
        transformers=[
            ("text", TfidfVectorizer(ngram_range=(1, 2), max_features=8000, sublinear_tf=True), "complaint_text"),
            ("num", StandardScaler(), ["affected_people_estimate", "days_reported"]),
            ("flags", "passthrough", ["has_safety_risk", "has_service_outage"]),
            ("cat", OneHotEncoder(handle_unknown="ignore"), ["location_type", "urban_rural"])
        ]
    )
    
    priority_pipeline = Pipeline([
        ("preprocessor", preprocessor),
        ("clf", LogisticRegression(
            C=3.0,
            max_iter=1000,
            class_weight="balanced",
            solver="lbfgs",
            random_state=42
        ))
    ])
    
    print("Training Priority Multi-Feature Pipeline...")
    priority_pipeline.fit(X_train, y_train)
    
    y_test_pred = priority_pipeline.predict(X_test)
    
    acc = accuracy_score(y_test, y_test_pred)
    prec, rec, f1, _ = precision_recall_fscore_support(y_test, y_test_pred, average="macro")
    
    print(f"Priority Test Accuracy : {acc * 100:.2f}%")
    print(f"Priority Test Macro F1 : {f1 * 100:.2f}%")
    
    # Save model bundle
    model_bundle = {
        "pipeline": priority_pipeline,
        "classes": list(priority_pipeline.classes_),
        "feature_cols": feature_cols
    }
    model_path = os.path.join(MODELS_DIR, "priority_model.joblib")
    joblib.dump(model_bundle, model_path)
    print(f"Saved priority model bundle to: {model_path}")
    
    # Save metrics
    prio_cm = confusion_matrix(y_test, y_test_pred, labels=priority_pipeline.classes_).tolist()
    metrics = {
        "accuracy": round(float(acc), 4),
        "macro_f1": round(float(f1), 4),
        "precision": round(float(prec), 4),
        "recall": round(float(rec), 4),
        "classes": list(priority_pipeline.classes_),
        "confusion_matrix": prio_cm,
        "classification_report": classification_report(y_test, y_test_pred, output_dict=True)
    }
    
    metrics_path = os.path.join(MODELS_DIR, "priority_metrics.json")
    with open(metrics_path, "w") as f:
        json.dump(metrics, f, indent=2)
    print(f"Saved priority metrics to: {metrics_path}")

if __name__ == "__main__":
    train_priority_model()
