from fastapi import APIRouter, UploadFile, File, HTTPException, Depends
from fastapi import BackgroundTasks
import pandas as pd
import numpy as np
from sklearn.ensemble import RandomForestClassifier
from sklearn.preprocessing import LabelEncoder
import joblib
import json
from typing import List, Dict, Any
import os

router = APIRouter(prefix="/ml", tags=["Machine Learning"])

# Simple in-memory storage for demo (use MongoDB in production)
trained_models = {}
model_metadata = {}

async def train_dynamic_model(dataset_id: str, csv_data: pd.DataFrame, churn_column: str, feature_columns: List[str]):
    """Train a model dynamically on uploaded data"""
    try:
        # Prepare data
        X = csv_data[feature_columns].copy()
        y = csv_data[churn_column].copy()
        
        # Encode categorical variables
        label_encoders = {}
        for col in X.select_dtypes(include=['object']).columns:
            le = LabelEncoder()
            X[col] = le.fit_transform(X[col].astype(str))
            label_encoders[col] = le
        
        # Handle missing values
        X = X.fillna(X.mean(numeric_only=True))
        
        # Encode target variable
        if y.dtype == 'object':
            le_target = LabelEncoder()
            y = le_target.fit_transform(y.astype(str))
            label_encoders['_target'] = le_target
        
        # Train model
        model = RandomForestClassifier(n_estimators=100, random_state=42, max_depth=10)
        model.fit(X, y)
        
        # Calculate feature importance
        feature_importance = {
            feature_columns[i]: float(model.feature_importances_[i])
            for i in range(len(feature_columns))
        }
        
        # Calculate accuracy
        accuracy = float(model.score(X, y))
        
        # Store model
        trained_models[dataset_id] = model
        model_metadata[dataset_id] = {
            'accuracy': accuracy,
            'feature_importance': feature_importance,
            'feature_columns': feature_columns,
            'churn_column': churn_column,
            'label_encoders': {k: str(v) for k, v in label_encoders.items()},
            'total_records': len(csv_data)
        }
        
        # Save to disk (optional)
        model_path = f"models/{dataset_id}_model.pkl"
        os.makedirs("models", exist_ok=True)
        joblib.dump(model, model_path)
        
    except Exception as e:
        print(f"Error training model: {str(e)}")
        raise

@router.post("/train-dynamic")
async def train_dynamic(
    dataset_id: str,
    file: UploadFile = File(...),
    churn_column: str = None,
    feature_columns: str = None,
    background_tasks: BackgroundTasks = BackgroundTasks()
):
    """Train a model dynamically using uploaded CSV"""
    try:
        # Read CSV
        contents = await file.read()
        df = pd.read_csv(__import__('io').BytesIO(contents))
        
        # Auto-detect churn column if not provided
        if not churn_column:
            churn_patterns = ['churn', 'status', 'attrition', 'inactive']
            for col in df.columns:
                if any(pattern in col.lower() for pattern in churn_patterns):
                    churn_column = col
                    break
        
        if not churn_column or churn_column not in df.columns:
            raise HTTPException(status_code=400, detail="Churn column not found")
        
        # Parse feature columns
        if feature_columns:
            if isinstance(feature_columns, str):
                feature_columns = json.loads(feature_columns)
        else:
            feature_columns = [col for col in df.columns if col != churn_column]
        
        # Train in background
        background_tasks.add_task(
            train_dynamic_model,
            dataset_id,
            df,
            churn_column,
            feature_columns
        )
        
        return {
            "message": "Model training started",
            "dataset_id": dataset_id,
            "status": "training"
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/model-performance/{dataset_id}")
async def get_model_performance(dataset_id: str):
    """Get trained model performance metrics"""
    if dataset_id not in model_metadata:
        raise HTTPException(status_code=404, detail="Model not found")
    
    metadata = model_metadata[dataset_id]
    return {
        "dataset_id": dataset_id,
        "accuracy": metadata['accuracy'],
        "feature_importance": metadata['feature_importance'],
        "total_records": metadata['total_records'],
        "feature_count": len(metadata['feature_columns'])
    }

@router.post("/predict-churn")
async def predict_churn(
    dataset_id: str,
    data: Dict[str, Any]
):
    """Predict churn for a customer using trained model"""
    if dataset_id not in trained_models:
        raise HTTPException(status_code=404, detail="Model not found or not trained yet")
    
    try:
        model = trained_models[dataset_id]
        metadata = model_metadata[dataset_id]
        
        # Prepare input
        feature_columns = metadata['feature_columns']
        X = np.array([data.get(col, 0) for col in feature_columns]).reshape(1, -1)
        
        # Predict
        prediction = model.predict(X)[0]
        probability = float(model.predict_proba(X)[0][1])
        
        # Risk score (0-100)
        risk_score = int(probability * 100)
        
        return {
            "dataset_id": dataset_id,
            "prediction": int(prediction),
            "probability": probability,
            "risk_score": risk_score,
            "risk_level": "HIGH" if risk_score > 70 else "MEDIUM" if risk_score > 40 else "LOW"
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/feature-importance/{dataset_id}")
async def get_feature_importance(dataset_id: str):
    """Get feature importance from trained model"""
    if dataset_id not in model_metadata:
        raise HTTPException(status_code=404, detail="Model not found")
    
    importance = model_metadata[dataset_id]['feature_importance']
    sorted_features = sorted(importance.items(), key=lambda x: x[1], reverse=True)
    
    return {
        "dataset_id": dataset_id,
        "feature_importance": dict(sorted_features),
        "top_5_features": dict(sorted_features[:5])
    }

@router.post("/retrain-if-needed/{dataset_id}")
async def retrain_if_needed(
    dataset_id: str,
    file: UploadFile = File(...),
    background_tasks: BackgroundTasks = BackgroundTasks()
):
    """Retrain model if performance drops below threshold"""
    try:
        if dataset_id not in model_metadata:
            return {"message": "Model not found, training new model", "status": "training"}
        
        # Read new data
        contents = await file.read()
        df = pd.read_csv(__import__('io').BytesIO(contents))
        
        # Get original metadata
        metadata = model_metadata[dataset_id]
        churn_column = metadata['churn_column']
        feature_columns = metadata['feature_columns']
        
        # Evaluate on new data
        model = trained_models[dataset_id]
        X = df[feature_columns].copy()
        y = df[churn_column].copy()
        
        new_accuracy = float(model.score(X, y))
        old_accuracy = metadata['accuracy']
        
        if new_accuracy < old_accuracy * 0.9:  # 10% drop triggers retrain
            background_tasks.add_task(
                train_dynamic_model,
                dataset_id,
                df,
                churn_column,
                feature_columns
            )
            return {
                "message": "Model performance dropped, retraining started",
                "old_accuracy": old_accuracy,
                "new_accuracy": new_accuracy,
                "status": "retraining"
            }
        else:
            return {
                "message": "Model performance is acceptable",
                "old_accuracy": old_accuracy,
                "new_accuracy": new_accuracy,
                "status": "no_retrain_needed"
            }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
