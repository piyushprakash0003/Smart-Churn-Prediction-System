import os
import io

import pandas as pd
from app.services.ml_service import FEATURE_COLS, predict_batch_summary, train_and_save

CONTRACT_MAP = {
    "month-to-month": 0,
    "month to month": 0,
    "one year": 1,
    "two year": 2,
    "two years": 2,
}
INTERNET_MAP = {
    "dsl": 0,
    "fiber optic": 1,
    "fibre optic": 1,
    "no internet service": 2,
    "no internet": 2,
    "none": 2,
    "no": 2,
}
CHURN_MAP = {"no": 0, "yes": 1}

COLUMN_ALIASES = {
    "customerid": "customerID",
    "id": "customerID",
    "customername": "customerName",
    "name": "customerName",
    "email": "email",
    "tenure": "tenure",
    "months": "tenure",
    "tenuremonths": "tenure",
    "monthlycharges": "MonthlyCharges",
    "monthlycharge": "MonthlyCharges",
    "monthlybill": "MonthlyCharges",
    "monthlyfee": "MonthlyCharges",
    "totalcharges": "TotalCharges",
    "totalcharge": "TotalCharges",
    "totalbill": "TotalCharges",
    "totalfee": "TotalCharges",
    "contract": "Contract",
    "contracttype": "Contract",
    "internetservice": "InternetService",
    "internet": "InternetService",
    "internettype": "InternetService",
    "churn": "Churn",
}

DEFAULT_FEATURE_VALUES = {
    "Contract": 0,
    "InternetService": 0,
}


def _normalize_text(value):
    if pd.isna(value):
        return value
    return str(value).strip()


def _normalize_category(value):
    value = _normalize_text(value)
    if pd.isna(value):
        return value
    return str(value).strip().lower()


def _normalize_columns(df: pd.DataFrame) -> pd.DataFrame:
    renamed = {}
    for column in df.columns:
        key = "".join(ch for ch in str(column).lower() if ch.isalnum())
        renamed[column] = COLUMN_ALIASES.get(key, column)
    return df.rename(columns=renamed)


def _resolve_target_column(df: pd.DataFrame, target_column: str | None) -> str | None:
    """Resolve target column against normalized DataFrame columns."""
    if not target_column:
        return None

    raw = str(target_column).strip()
    if raw in df.columns:
        return raw

    # Case-insensitive exact match
    lower_map = {str(col).strip().lower(): col for col in df.columns}
    if raw.lower() in lower_map:
        return lower_map[raw.lower()]

    # Alias-based normalized match (same transform used in _normalize_columns)
    key = "".join(ch for ch in raw.lower() if ch.isalnum())
    alias = COLUMN_ALIASES.get(key)
    if alias and alias in df.columns:
        return alias

    return None


def _customer_identifier(row):
    for column in ["customerID", "customerName", "email"]:
        value = row.get(column)
        if pd.notna(value) and str(value).strip():
            return str(value).strip()
    fallback = row.get("Index", row.get("index", "unknown"))
    return str(fallback)


def _build_insights(results: list[dict]) -> dict:
    total = len(results)
    high = [row for row in results if row["riskLevel"] == "HIGH"]
    medium = [row for row in results if row["riskLevel"] == "MEDIUM"]
    low = [row for row in results if row["riskLevel"] == "LOW"]
    avg_churn = round(sum(row["churnProbability"] for row in results) / total, 2) if total else 0.0
    top_customers = sorted(results, key=lambda row: row["churnProbability"], reverse=True)[:10]

    return {
        "totalCustomers": total,
        "highRiskCount": len(high),
        "mediumRiskCount": len(medium),
        "lowRiskCount": len(low),
        "avgChurnProbability": avg_churn,
        "topCustomers": top_customers,
    }


def _find_numeric_candidates(df: pd.DataFrame) -> list[str]:
    candidates = []
    for column in df.columns:
        if column in {"Contract", "InternetService", "Churn"}:
            continue
        numeric = pd.to_numeric(df[column], errors="coerce")
        if numeric.notna().any():
            candidates.append(column)
    return candidates


def _coalesce_feature_columns(df: pd.DataFrame) -> tuple[pd.DataFrame, list[str]]:
    warnings = []
    numeric_candidates = _find_numeric_candidates(df)

    fallback_order = [
        ("tenure", "tenure was missing, so the first numeric column was used."),
        ("MonthlyCharges", "MonthlyCharges was missing, so a numeric column from the CSV was used."),
        ("TotalCharges", "TotalCharges was missing, so a numeric column from the CSV was used."),
    ]
    used_candidates = set()

    for target, warning in fallback_order:
        if target in df.columns:
            continue
        for candidate in numeric_candidates:
            if candidate in used_candidates:
                continue
            df[target] = pd.to_numeric(df[candidate], errors="coerce")
            used_candidates.add(candidate)
            warnings.append(f"{warning} Using `{candidate}`.")
            break

    if "TotalCharges" not in df.columns and {"tenure", "MonthlyCharges"}.issubset(df.columns):
        df["TotalCharges"] = pd.to_numeric(df["tenure"], errors="coerce") * pd.to_numeric(
            df["MonthlyCharges"], errors="coerce"
        )
        warnings.append("TotalCharges was missing, so it was estimated from tenure x MonthlyCharges.")

    if "MonthlyCharges" not in df.columns and {"tenure", "TotalCharges"}.issubset(df.columns):
        tenure = pd.to_numeric(df["tenure"], errors="coerce").replace(0, pd.NA)
        df["MonthlyCharges"] = pd.to_numeric(df["TotalCharges"], errors="coerce") / tenure
        warnings.append("MonthlyCharges was missing, so it was estimated from TotalCharges / tenure.")

    if "tenure" not in df.columns and {"TotalCharges", "MonthlyCharges"}.issubset(df.columns):
        monthly = pd.to_numeric(df["MonthlyCharges"], errors="coerce").replace(0, pd.NA)
        df["tenure"] = pd.to_numeric(df["TotalCharges"], errors="coerce") / monthly
        warnings.append("tenure was missing, so it was estimated from TotalCharges / MonthlyCharges.")

    for column, default in DEFAULT_FEATURE_VALUES.items():
        if column not in df.columns:
            df[column] = default
            warnings.append(f"{column} was missing, so a default value was used.")

    return df, warnings


def _encode_df_dynamic(df: pd.DataFrame, target_column: str) -> pd.DataFrame:
    """Dynamic encoding that handles any columns"""
    df = df.copy()

    # Handle target column
    if target_column in df.columns:
        # Normalize common churn labels before numeric coercion.
        if df[target_column].dtype == 'object':
            mapped = df[target_column].map(_normalize_category).map(CHURN_MAP)
            df[target_column] = mapped.where(mapped.notna(), df[target_column])
        df[target_column] = pd.to_numeric(df[target_column], errors="coerce")

    # Handle known categorical columns
    for column in ["Contract", "InternetService", "Churn"]:
        if column in df.columns and column != target_column:
            df[column] = df[column].map(_normalize_text)

    # Encode known categoricals
    if "Contract" in df.columns:
        df["Contract"] = df["Contract"].map(_normalize_category).map(CONTRACT_MAP)
    if "InternetService" in df.columns:
        df["InternetService"] = df["InternetService"].map(_normalize_category).map(INTERNET_MAP)

    # Convert numeric columns
    for column in df.columns:
        if column == target_column:
            continue
        if pd.api.types.is_numeric_dtype(df[column]):
            df[column] = pd.to_numeric(df[column], errors="coerce")
        elif df[column].dtype == 'object':
            # For categorical columns, create numeric encoding
            unique_vals = df[column].unique()
            if len(unique_vals) <= 20:  # Only encode if reasonable number of categories
                val_map = {val: i for i, val in enumerate(unique_vals)}
                df[column] = df[column].map(val_map)

    return df


def _detect_features(df: pd.DataFrame, target_column: str) -> list[str]:
    """Automatically detect suitable feature columns"""
    features = []

    for col in df.columns:
        if col == target_column or col in ["customerID", "customerName", "email"]:
            continue

        # Include numeric columns
        if pd.api.types.is_numeric_dtype(df[col]):
            features.append(col)
        # Include categorical columns with reasonable cardinality
        elif df[col].dtype == 'object' and df[col].nunique() <= 20:
            features.append(col)

    return features


def process_csv(file_bytes: bytes, custom_features: list = None, target_column: str = None) -> dict:
    df = pd.read_csv(io.BytesIO(file_bytes))
    requested_target = target_column

    # Normalize column names
    df = _normalize_columns(df)

    # Resolve user-selected target column name after normalization/alias mapping.
    target_column = _resolve_target_column(df, target_column)

    # Detect churn column if not specified.
    # For scoring-only uploads, churn label may not exist; allow target_column=None.
    if not target_column:
        churn_candidates = [col for col in df.columns if col.lower() in ["churn", "churned", "attrition", "left"]]
        target_column = churn_candidates[0] if churn_candidates else None
    elif target_column not in df.columns:
        raise ValueError(f"Target column '{requested_target}' not found in CSV. Please specify the churn column name.")

    # Basic preprocessing
    if target_column:
        df = _encode_df_dynamic(df, target_column)

    # Determine features to use
    if custom_features:
        features_to_use = [col for col in custom_features if col in df.columns and col != target_column]
    else:
        # Auto-detect features
        features_to_use = _detect_features(df, target_column)

    if not features_to_use:
        raise ValueError("No suitable feature columns found for prediction")

    # Filter to relevant columns
    relevant_cols = features_to_use + ( [target_column] if target_column else [] ) + ["customerID", "customerName", "email"]
    df = df[[col for col in relevant_cols if col in df.columns]]

    # Remove rows with missing target only when a target exists
    if target_column:
        df.dropna(subset=[target_column], inplace=True)

    if df.empty:
        raise ValueError("No valid rows found after preprocessing")

    # Make predictions
    results = predict_batch_summary(df, features_to_use)

    # Add customer identifiers
    for index, row in enumerate(df.itertuples(index=True)):
        if index < len(results):
            results[index]["customerId"] = _customer_identifier(row._asdict())

    return {
        "processed": len(results),
        "results": results,
        "insights": _build_insights(results),
        "features_used": features_to_use,
        "target_column": target_column,
        "warnings": [] if target_column else ["No churn target column found; predictions were generated in scoring-only mode."]
    }

def retrain_model(csv_path: str) -> dict:
    train_and_save(csv_path)
    return {"status": "success", "message": "Model retrained successfully"}
