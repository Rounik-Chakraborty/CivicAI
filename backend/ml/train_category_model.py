"""
Category & Subcategory Classifier Trainer
Trains TF-IDF + Calibrated Logistic Regression models on CivicAI dataset.
Computes and persists accuracy, F1-scores, and classification metrics.
"""

import os
import sys
import json
import joblib
import pandas as pd
import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.calibration import CalibratedClassifierCV
from sklearn.pipeline import Pipeline
from sklearn.metrics import accuracy_score, precision_recall_fscore_support, classification_report, confusion_matrix

BASE_DIR = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
DATA_DIR = os.path.join(BASE_DIR, "data")
MODELS_DIR = os.path.join(BASE_DIR, "backend", "models")
os.makedirs(MODELS_DIR, exist_ok=True)

def train_category_models():
    print("Loading train, validation, and test splits...")
    train_df = pd.read_csv(os.path.join(DATA_DIR, "train.csv"))
    val_df = pd.read_csv(os.path.join(DATA_DIR, "validation.csv"))
    test_df = pd.read_csv(os.path.join(DATA_DIR, "test.csv"))
    
    # Text input
    X_train = train_df["complaint_text"]
    y_train_cat = train_df["category"]
    y_train_subcat = train_df["subcategory"]
    
    X_val = val_df["complaint_text"]
    y_val_cat = val_df["category"]
    y_val_subcat = val_df["subcategory"]
    
    X_test = test_df["complaint_text"]
    y_test_cat = test_df["category"]
    y_test_subcat = test_df["subcategory"]
    
    print("--- 1. Training Category Classifier (16 Classes) ---")
    cat_pipeline = Pipeline([
        ("tfidf", TfidfVectorizer(
            ngram_range=(1, 2),
            max_features=12000,
            sublinear_tf=True,
            strip_accents="unicode"
        )),
        ("clf", LogisticRegression(
            C=4.0,
            max_iter=1000,
            class_weight="balanced",
            solver="lbfgs",
            random_state=42
        ))
    ])
    
    cat_pipeline.fit(X_train, y_train_cat)
    
    # Evaluate Category model on Test set
    y_test_cat_pred = cat_pipeline.predict(X_test)
    y_test_cat_proba = cat_pipeline.predict_proba(X_test)
    
    cat_acc = accuracy_score(y_test_cat, y_test_cat_pred)
    cat_prec, cat_rec, cat_f1, _ = precision_recall_fscore_support(y_test_cat, y_test_cat_pred, average="macro")
    
    print(f"Category Test Accuracy : {cat_acc * 100:.2f}%")
    print(f"Category Test Macro F1 : {cat_f1 * 100:.2f}%")
    
    print("--- 2. Training Subcategory Classifier (57 Classes) ---")
    subcat_pipeline = Pipeline([
        ("tfidf", TfidfVectorizer(
            ngram_range=(1, 2),
            max_features=18000,
            sublinear_tf=True,
            strip_accents="unicode"
        )),
        ("clf", LogisticRegression(
            C=5.0,
            max_iter=1000,
            class_weight="balanced",
            solver="lbfgs",
            random_state=42
        ))
    ])
    
    subcat_pipeline.fit(X_train, y_train_subcat)
    
    y_test_subcat_pred = subcat_pipeline.predict(X_test)
    subcat_acc = accuracy_score(y_test_subcat, y_test_subcat_pred)
    subcat_prec, subcat_rec, subcat_f1, _ = precision_recall_fscore_support(y_test_subcat, y_test_subcat_pred, average="macro")
    
    print(f"Subcategory Test Accuracy : {subcat_acc * 100:.2f}%")
    print(f"Subcategory Test Macro F1 : {subcat_f1 * 100:.2f}%")
    
    # Save models
    model_bundle = {
        "category_model": cat_pipeline,
        "subcategory_model": subcat_pipeline,
        "categories": list(cat_pipeline.classes_),
        "subcategories": list(subcat_pipeline.classes_)
    }
    model_path = os.path.join(MODELS_DIR, "category_model.joblib")
    joblib.dump(model_bundle, model_path)
    print(f"Saved category model bundle to: {model_path}")
    
    # Save evaluation metrics
    cat_cm = confusion_matrix(y_test_cat, y_test_cat_pred, labels=cat_pipeline.classes_).tolist()
    metrics = {
        "category": {
            "accuracy": round(float(cat_acc), 4),
            "macro_f1": round(float(cat_f1), 4),
            "precision": round(float(cat_prec), 4),
            "recall": round(float(cat_rec), 4),
            "classes": list(cat_pipeline.classes_),
            "confusion_matrix": cat_cm
        },
        "subcategory": {
            "accuracy": round(float(subcat_acc), 4),
            "macro_f1": round(float(subcat_f1), 4),
            "precision": round(float(subcat_prec), 4),
            "recall": round(float(subcat_rec), 4),
            "num_classes": len(subcat_pipeline.classes_)
        }
    }
    
    metrics_path = os.path.join(MODELS_DIR, "category_metrics.json")
    with open(metrics_path, "w") as f:
        json.dump(metrics, f, indent=2)
    print(f"Saved category metrics to: {metrics_path}")

if __name__ == "__main__":
    train_category_models()
