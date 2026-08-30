"""
Resolution Time Regressor & Severity Model Trainer
Trains Gradient Boosting Regressor to estimate resolution duration in days with confidence intervals.
"""

import os
import json
import joblib
import pandas as pd
import numpy as np
from sklearn.preprocessing import OneHotEncoder, StandardScaler
from sklearn.compose import ColumnTransformer
from sklearn.pipeline import Pipeline
from sklearn.ensemble import GradientBoostingRegressor
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score

BASE_DIR = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
DATA_DIR = os.path.join(BASE_DIR, "data")
MODELS_DIR = os.path.join(BASE_DIR, "backend", "models")
os.makedirs(MODELS_DIR, exist_ok=True)

def train_resolution_model():
    print("Loading train and test splits for resolution model...")
    train_df = pd.read_csv(os.path.join(DATA_DIR, "train.csv"))
    test_df = pd.read_csv(os.path.join(DATA_DIR, "test.csv"))
    
    cat_cols = ["category", "subcategory", "priority", "location_type", "urban_rural"]
    num_cols = ["severity_score", "affected_people_estimate", "days_reported"]
    flag_cols = ["has_safety_risk", "has_service_outage"]
    
    feature_cols = cat_cols + num_cols + flag_cols
    
    X_train = train_df[feature_cols]
    y_train = train_df["resolution_days"]
    
    X_test = test_df[feature_cols]
    y_test = test_df["resolution_days"]
    
    preprocessor = ColumnTransformer(
        transformers=[
            ("cat", OneHotEncoder(handle_unknown="ignore"), cat_cols),
            ("num", StandardScaler(), num_cols),
            ("flags", "passthrough", flag_cols)
        ]
    )
    
    reg_pipeline = Pipeline([
        ("preprocessor", preprocessor),
        ("reg", GradientBoostingRegressor(
            n_estimators=150,
            learning_rate=0.08,
            max_depth=5,
            random_state=42
        ))
    ])
    
    print("Training Resolution Regressor (Gradient Boosting)...")
    reg_pipeline.fit(X_train, y_train)
    
    y_test_pred = reg_pipeline.predict(X_test)
    
    mae = mean_absolute_error(y_test, y_test_pred)
    rmse = np.sqrt(mean_squared_error(y_test, y_test_pred))
    r2 = r2_score(y_test, y_test_pred)
    
    print(f"Resolution Test MAE  : {mae:.2f} days")
    print(f"Resolution Test RMSE : {rmse:.2f} days")
    print(f"Resolution Test R²   : {r2:.4f}")
    
    # Save model bundle
    model_bundle = {
        "pipeline": reg_pipeline,
        "feature_cols": feature_cols,
        "mae": float(mae),
        "rmse": float(rmse),
        "r2": float(r2)
    }
    model_path = os.path.join(MODELS_DIR, "resolution_model.joblib")
    joblib.dump(model_bundle, model_path)
    print(f"Saved resolution model bundle to: {model_path}")
    
    # Save metrics
    metrics = {
        "mae": round(float(mae), 3),
        "rmse": round(float(rmse), 3),
        "r2": round(float(r2), 4),
        "feature_columns": feature_cols
    }
    
    metrics_path = os.path.join(MODELS_DIR, "resolution_metrics.json")
    with open(metrics_path, "w") as f:
        json.dump(metrics, f, indent=2)
    print(f"Saved resolution metrics to: {metrics_path}")

if __name__ == "__main__":
    train_resolution_model()
