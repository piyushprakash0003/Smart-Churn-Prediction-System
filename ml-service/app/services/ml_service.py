import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import LabelEncoder, StandardScaler
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import accuracy_score, classification_report
import joblib
import os
from typing import List, Dict, Any, Tuple

# Dynamic feature columns - will be determined at runtime
FEATURE_COLS = ['tenure', 'MonthlyCharges', 'TotalCharges', 'Contract', 'InternetService']
MODEL_PATH    = os.path.join(os.path.dirname(__file__), "churn_model.joblib")
SCALER_PATH = os.path.join(os.path.dirname(__file__), "feature_scaler.joblib")

_model = None
_scaler = None
_trained_features = None  # Store the features the model was trained on

CONTRACT_MAP  = {"Month-to-month": 0, "One year": 1, "Two year": 2}
INTERNET_MAP  = {"DSL": 0, "Fiber optic": 1, "No internet service": 2, "No": 2}
CHURN_MAP     = {"No": 0, "Yes": 1}

def train_and_save(csv_path: str, custom_features: List[str] = None, target_column: str = "Churn"):
    """
    Train model with dynamic features using Logistic Regression
    Args:
        csv_path: Path to CSV file
        custom_features: List of feature column names to use (if None, auto-detect)
        target_column: Name of the target column (default: "Churn")
    """
    global _trained_features

    df = pd.read_csv(csv_path)

    # Drop non-feature columns
    drop_cols = ["customerID", "customerName", "email", "Index", "index"]
    df.drop([col for col in drop_cols if col in df.columns], axis=1, inplace=True, errors="ignore")

    # Handle target column
    if target_column not in df.columns:
        # Try to find churn column with different names
        churn_candidates = [col for col in df.columns if col.lower() in ["churn", "churned", "attrition", "left"]]
        if churn_candidates:
            target_column = churn_candidates[0]
        else:
            raise ValueError(f"Target column '{target_column}' not found and no churn column detected")

    # Convert target to numeric (handle Yes/No strings)
    if df[target_column].dtype == 'object':
        # Map common churn values
        churn_map = {"No": 0, "Yes": 1, "no": 0, "yes": 1, "False": 0, "True": 1, "0": 0, "1": 1}
        df[target_column] = df[target_column].map(churn_map)

    # If still not numeric, try pd.to_numeric
    if not pd.api.types.is_numeric_dtype(df[target_column]):
        df[target_column] = pd.to_numeric(df[target_column], errors="coerce")

    df.dropna(subset=[target_column], inplace=True)

    # Determine features to use
    if custom_features:
        features_to_use = [col for col in custom_features if col in df.columns and col != target_column]
    else:
        # Auto-detect numeric features
        features_to_use = []
        for col in df.columns:
            if col == target_column or col in drop_cols:
                continue
            # Try to convert to numeric
            numeric_series = pd.to_numeric(df[col], errors="coerce")
            if numeric_series.notna().sum() / len(df) >= 0.8:  # At least 80% numeric
                features_to_use.append(col)
                df[col] = numeric_series
            elif df[col].dtype == 'object' and df[col].nunique() <= 20:
                # Encode categorical columns with reasonable cardinality
                features_to_use.append(col)
            elif df[col].dtype in ['int64', 'float64']:
                features_to_use.append(col)

    if not features_to_use:
        raise ValueError("No suitable feature columns found for training")

    # Encode categorical features
    for col in features_to_use:
        if df[col].dtype == 'object':
            le = LabelEncoder()
            df[col] = le.fit_transform(df[col].astype(str))

    # Prepare data
    X = df[features_to_use]
    y = df[target_column]

    # Handle missing values
    X = X.fillna(X.mean(numeric_only=True))
    X = X.fillna(0)

    # Scale features
    scaler = StandardScaler()
    X_scaled = scaler.fit_transform(X)

    X_train, X_test, y_train, y_test = train_test_split(X_scaled, y, test_size=0.2, random_state=42)

    # Train Logistic Regression model
    model = LogisticRegression(random_state=42, max_iter=1000)
    model.fit(X_train, y_train)

    # Evaluate
    y_pred = model.predict(X_test)
    accuracy = accuracy_score(y_test, y_pred)

    # Save model and scaler
    joblib.dump(model, MODEL_PATH)
    joblib.dump(scaler, SCALER_PATH)

    # Store trained features for later use
    _trained_features = features_to_use

    # Calculate feature importance based on model coefficients
    coefs = model.coef_[0]
    importance = {feat: float(abs(coef)) for feat, coef in zip(features_to_use, coefs)}

    # Save feature metadata
    metadata = {
        "features": features_to_use,
        "target_column": target_column,
        "accuracy": accuracy,
        "feature_importance": importance
    }
    joblib.dump(metadata, os.path.join(os.path.dirname(__file__), "model_metadata.joblib"))

    print(f"Logistic Regression Model trained with features: {features_to_use}")
    print(f"Accuracy: {accuracy:.3f}")
    print(f"Model saved to {MODEL_PATH}")

    return model, None, scaler, metadata

def load_model():
    global _model, _scaler, _trained_features
    if _model is None:
        if not os.path.exists(MODEL_PATH):
            csv_path = os.path.join(os.path.dirname(__file__), "../../data/telco.csv")
            if os.path.exists(csv_path):
                train_and_save(csv_path)
            else:
                raise FileNotFoundError("Model not found. Please train first via /train endpoint.")
        _model = joblib.load(MODEL_PATH)
        _scaler = joblib.load(SCALER_PATH) if os.path.exists(SCALER_PATH) else None

        # Load metadata if available
        metadata_path = os.path.join(os.path.dirname(__file__), "model_metadata.joblib")
        if os.path.exists(metadata_path):
            metadata = joblib.load(metadata_path)
            _trained_features = metadata.get("features", FEATURE_COLS)
        else:
            _trained_features = FEATURE_COLS

    return _model, None, _scaler, _trained_features


def _risk_level(churn_prob: float) -> str:
    if churn_prob < 0.40:
        return "LOW"
    if churn_prob < 0.70:
        return "MEDIUM"
    return "HIGH"


def _heuristic_batch_summary(df: pd.DataFrame, features: List[str]) -> list[dict]:
    """Fallback scorer for datasets that don't match the trained model schema."""
    if not features:
        raise ValueError("No features available for heuristic scoring")

    X = pd.DataFrame(index=df.index)
    for col in features:
        if col not in df.columns:
            continue
        series = df[col]
        if pd.api.types.is_numeric_dtype(series):
            vals = pd.to_numeric(series, errors="coerce")
            lo, hi = vals.min(skipna=True), vals.max(skipna=True)
            if pd.notna(lo) and pd.notna(hi) and hi > lo:
                X[col] = (vals - lo) / (hi - lo)
            else:
                X[col] = vals.fillna(0)
        else:
            # Lightweight categorical encoding for fallback scoring.
            labels = series.astype(str).fillna("missing")
            code_map = {v: i for i, v in enumerate(labels.unique())}
            enc = labels.map(code_map).astype(float)
            lo, hi = enc.min(skipna=True), enc.max(skipna=True)
            X[col] = (enc - lo) / (hi - lo) if hi > lo else 0.0

    if X.empty:
        raise ValueError("No usable columns available for fallback scoring")

    # Risk heuristic: lower normalized composite implies higher churn risk.
    composite = X.fillna(0).mean(axis=1)
    churn_prob = (1.0 - composite).clip(0, 1)

    results = []
    for i, (_, row) in enumerate(df.iterrows()):
        prob = float(churn_prob.iloc[i])
        risk_level = _risk_level(prob)
        results.append({
            "customerId": str(row.get("customerID", row.get("customerName", row.get("email", i)))),
            "name": row.get("customerName") or row.get("customerID") or str(i),
            "email": row.get("email"),
            "tenure": float(row.get("tenure", 0)) if pd.notna(row.get("tenure", 0)) else 0.0,
            "monthlyCharges": float(row.get("MonthlyCharges", 0)) if pd.notna(row.get("MonthlyCharges", 0)) else 0.0,
            "totalCharges": float(row.get("TotalCharges", 0)) if pd.notna(row.get("TotalCharges", 0)) else 0.0,
            "contract": str(row.get("Contract", "")),
            "internetService": str(row.get("InternetService", "")),
            "churnProbability": round(prob * 100, 2),
            "churnPrediction": bool(prob >= 0.5),
            "riskLevel": risk_level,
            "confidenceScore": 60.0,
            "shapExplanation": [],
            "recommendedAction": _batch_recommendation(risk_level, row),
        })
    return results


def predict_batch_summary(df: pd.DataFrame, custom_features: List[str] = None) -> list[dict]:
    model, _, scaler, trained_features = load_model()

    # Build inference matrix to match the model's trained schema exactly.
    # This prevents shape mismatch errors when uploaded CSV columns differ.
    schema = trained_features or FEATURE_COLS
    if not schema:
        raise ValueError("No trained feature schema available")

    available = [col for col in schema if col in df.columns]
    if not available:
        # For non-telecom/custom schemas, fall back to a dataset-driven scorer
        # instead of failing the entire upload flow.
        fallback_features = [c for c in (custom_features or []) if c in df.columns]
        if not fallback_features:
            fallback_features = [
                c for c in df.columns
                if c not in ["customerID", "customerName", "email", "Churn", "Index", "index"]
            ]
        return _heuristic_batch_summary(df, fallback_features)

    X = pd.DataFrame(index=df.index)
    for col in schema:
        if col in df.columns:
            X[col] = df[col]
        else:
            X[col] = 0

    # Encode categorical features
    for col in schema:
        if X[col].dtype == 'object':
            unique_vals = X[col].unique()
            val_map = {val: i for i, val in enumerate(unique_vals)}
            X[col] = X[col].map(val_map)

    # Handle missing values
    X = X.fillna(X.mean(numeric_only=True))
    X = X.fillna(0)

    # Scale if scaler exists
    if scaler:
        X_scaled = scaler.transform(X)
    else:
        X_scaled = X.values

    # Make predictions
    probabilities = model.predict_proba(X_scaled)

    results = []
    for idx, row in df.iterrows():
        proba = probabilities[len(results)]
        churn_prob = float(proba[1])
        risk_level = _risk_level(churn_prob)

        # Generate coefficient-based feature importance for this prediction
        sv = model.coef_[0] * X_scaled[len(results)]

        shap_explanation = []
        for i, col in enumerate(schema):
            if i < len(sv):
                val = float(X.iloc[len(results), X.columns.get_loc(col)])
                contrib = float(sv[i])
                impact = "increases churn risk" if contrib > 0 else "decreases churn risk"
                shap_explanation.append({
                    "feature": col,
                    "label": col.replace("_", " ").title(),
                    "value": val,
                    "shapValue": contrib,
                    "impact": impact
                })

        shap_explanation.sort(key=lambda x: abs(x["shapValue"]), reverse=True)

        results.append({
            "customerId": str(row.get("customerID", row.get("customerName", row.get("email", idx)))),
            "name": row.get("customerName") or row.get("customerID") or str(idx),
            "email": row.get("email"),
            "tenure": float(row.get("tenure", 0)),
            "monthlyCharges": float(row.get("MonthlyCharges", 0)),
            "totalCharges": float(row.get("TotalCharges", 0)),
            "contract": str(row.get("Contract", "")),
            "internetService": str(row.get("InternetService", "")),
            "churnProbability": round(churn_prob * 100, 2),
            "churnPrediction": bool(churn_prob >= 0.5),
            "riskLevel": risk_level,
            "confidenceScore": round(float(max(proba)) * 100, 2),
            "shapExplanation": shap_explanation,
            "recommendedAction": _batch_recommendation(risk_level, row),
        })

    return results


def predict(features: dict, custom_features: List[str] = None) -> dict:
    model, _, scaler, trained_features = load_model()

    # Determine features to use
    if custom_features:
        features_to_use = custom_features
    else:
        features_to_use = trained_features

    # Prepare feature vector
    feature_values = []
    for col in features_to_use:
        value = features.get(col, 0)
        if isinstance(value, str):
            # Try to encode categorical
            value = hash(value) % 1000  # Simple encoding for now
        feature_values.append(float(value))

    X = np.array([feature_values])

    # Scale if scaler exists
    if scaler:
        X_scaled = scaler.transform(X)
    else:
        X_scaled = X

    proba = model.predict_proba(X_scaled)[0]
    churn_prob = float(proba[1])
    prediction = bool(churn_prob >= 0.5)
    risk = _risk_level(churn_prob)

    # Generate coefficient-based feature importance
    sv = model.coef_[0] * X_scaled[0]

    shap_explanation = []
    for i, col in enumerate(features_to_use):
        if i < len(sv):
            contrib = float(sv[i])
            impact = "increases churn risk" if contrib > 0 else "decreases churn risk"
            shap_explanation.append({
                "feature": col,
                "label": col.replace("_", " ").title(),
                "value": feature_values[i],
                "shapValue": contrib,
                "impact": impact
            })

    shap_explanation.sort(key=lambda x: abs(x["shapValue"]), reverse=True)

    recommendations = _generate_recommendations(features, churn_prob)
    explanation = _business_explanation(shap_explanation, features)

    return {
        "churnProbability": round(churn_prob * 100, 2),
        "churnPrediction": prediction,
        "riskLevel": risk,
        "confidenceScore": round(float(max(proba)) * 100, 2),
        "shapExplanation": shap_explanation,
        "recommendations": recommendations,
        "businessExplanation": explanation
    }

def _generate_recommendations(features: dict, prob: float) -> list:
    recs = []
    if features.get("Contract", 0) == 0:
        recs.append("Offer a discounted annual or two-year contract to increase commitment.")
    if features.get("MonthlyCharges", 0) > 70:
        recs.append("Provide a loyalty discount or bundle offer to reduce perceived cost.")
    if features.get("tenure", 0) < 12:
        recs.append("Assign a dedicated onboarding specialist to improve early experience.")
    if features.get("InternetService", 0) == 1:
        recs.append("Proactively check service quality — Fiber optic customers churn more.")
    if prob > 0.65:
        recs.append("Escalate to retention team immediately for a personal outreach call.")
    if not recs:
        recs.append("Maintain regular engagement and monitor for any service issues.")
    return recs

def _business_explanation(shap_exp: list, features: dict) -> str:
    top = shap_exp[:3]
    parts = []
    for item in top:
        if abs(item["shapValue"]) > 0.01:
            parts.append(f"{item['label']} ({item['impact']})")
    if parts:
        return "Key churn drivers: " + ", ".join(parts) + "."
    return "No dominant churn factors identified."


def _batch_recommendation(risk_level: str, row) -> str:
    if risk_level == "HIGH":
        return "Escalate to retention team and contact this customer today."
    if risk_level == "MEDIUM":
        return "Offer a targeted discount or contract upgrade."
    if float(row.get("tenure", 0)) < 12:
        return "Continue onboarding support and check satisfaction."
    return "Monitor normally and maintain engagement."


def analyze_csv_columns(csv_path: str) -> Dict[str, Any]:
    """
    Analyze CSV file and detect potential columns for churn prediction
    Returns column analysis, suggested features, and churn column detection
    """
    df = pd.read_csv(csv_path)

    analysis = {
        "total_rows": len(df),
        "total_columns": len(df.columns),
        "columns": {},
        "suggested_features": [],
        "detected_churn_column": None,
        "missing_recommendations": []
    }

    # Analyze each column
    for col in df.columns:
        col_info = {
            "name": col,
            "dtype": str(df[col].dtype),
            "null_count": int(df[col].isnull().sum()),
            "unique_count": int(df[col].nunique()),
            "sample_values": df[col].dropna().head(3).tolist()
        }

        # Detect data type
        if pd.api.types.is_numeric_dtype(df[col]):
            col_info["data_type"] = "numeric"
            col_info["stats"] = {
                "mean": float(df[col].mean()),
                "std": float(df[col].std()),
                "min": float(df[col].min()),
                "max": float(df[col].max())
            }
        elif pd.api.types.is_datetime64_any_dtype(df[col]):
            col_info["data_type"] = "datetime"
        else:
            col_info["data_type"] = "categorical"
            col_info["categories"] = df[col].value_counts().head(5).to_dict()

        analysis["columns"][col] = col_info

    # Detect churn column
    churn_keywords = ["churn", "churned", "attrition", "left", "cancelled", "terminated"]
    for col in df.columns:
        col_lower = col.lower()
        if any(keyword in col_lower for keyword in churn_keywords):
            analysis["detected_churn_column"] = col
            break

    # Suggest features
    for col in df.columns:
        if col == analysis["detected_churn_column"]:
            continue

        col_lower = col.lower()

        # High priority features
        if any(keyword in col_lower for keyword in ["tenure", "age", "months", "years", "duration"]):
            analysis["suggested_features"].append({"name": col, "priority": "high", "reason": "Time-based metric"})
        elif any(keyword in col_lower for keyword in ["charge", "fee", "cost", "price", "amount", "bill"]):
            analysis["suggested_features"].append({"name": col, "priority": "high", "reason": "Financial metric"})
        elif any(keyword in col_lower for keyword in ["contract", "plan", "subscription", "service"]):
            analysis["suggested_features"].append({"name": col, "priority": "high", "reason": "Service/Contract type"})

        # Medium priority features
        elif pd.api.types.is_numeric_dtype(df[col]) and df[col].nunique() > 10:
            analysis["suggested_features"].append({"name": col, "priority": "medium", "reason": "Numeric feature"})
        elif df[col].nunique() <= 10 and df[col].nunique() > 2:
            analysis["suggested_features"].append({"name": col, "priority": "medium", "reason": "Categorical feature"})

    # Sort suggested features by priority
    priority_order = {"high": 0, "medium": 1, "low": 2}
    analysis["suggested_features"].sort(key=lambda x: priority_order.get(x["priority"], 3))

    # Recommendations for missing common columns
    common_columns = {
        "tenure": ["tenure", "months", "duration", "age"],
        "charges": ["monthlycharges", "monthly_charge", "fee", "cost"],
        "contract": ["contract", "plan", "subscription"],
        "service": ["internetservice", "service", "product"]
    }

    for category, keywords in common_columns.items():
        found = any(any(kw in col.lower() for kw in keywords) for col in df.columns)
        if not found:
            analysis["missing_recommendations"].append(f"Consider adding a '{category}' column")

    return analysis
