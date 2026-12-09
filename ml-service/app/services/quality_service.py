import pandas as pd
import numpy as np
from typing import Dict, Any, List, Tuple

def calculate_quality_score(df: pd.DataFrame) -> Dict[str, Any]:
    total_rows = len(df)
    if total_rows == 0:
        return {
            "score": 0,
            "total_rows": 0,
            "duplicate_rows": 0,
            "missing_counts": {},
            "missing_percentages": {},
            "columns_with_missing": [],
            "has_duplicates": False,
            "issues": ["Dataset is empty"]
        }
    
    total_elements = total_rows * len(df.columns)
    
    # Calculate missing values
    missing_counts = df.isnull().sum().to_dict()
    missing_percentages = {col: round((count / total_rows) * 100, 2) for col, count in missing_counts.items()}
    columns_with_missing = [col for col, count in missing_counts.items() if count > 0]
    total_missing = sum(missing_counts.values())
    
    # Calculate duplicates
    duplicate_rows = int(df.duplicated().sum())
    has_duplicates = duplicate_rows > 0
    
    # Base score is 100
    score = 100
    
    # Deduct for missing values: percentage of missing elements * weight
    if total_elements > 0:
        missing_ratio = total_missing / total_elements
        score -= int(missing_ratio * 50)  # Up to 50 points off for missing values
        
    # Deduct for duplicates: ratio of duplicate rows
    if total_rows > 0:
        duplicate_ratio = duplicate_rows / total_rows
        score -= int(duplicate_ratio * 30)  # Up to 30 points off for duplicates
        
    # Extra deductions for completely empty columns
    empty_cols = [col for col, count in missing_counts.items() if count == total_rows]
    score -= len(empty_cols) * 5
    
    # Ensure score is between 0 and 100
    score = max(0, min(100, score))
    
    issues = []
    if total_missing > 0:
        issues.append(f"Found {total_missing} missing values across {len(columns_with_missing)} columns.")
    if duplicate_rows > 0:
        issues.append(f"Found {duplicate_rows} duplicate rows.")
    if empty_cols:
        issues.append(f"Columns are completely empty: {', '.join(empty_cols)}")
        
    return {
        "score": score,
        "total_rows": total_rows,
        "duplicate_rows": duplicate_rows,
        "missing_counts": {k: int(v) for k, v in missing_counts.items()},
        "missing_percentages": missing_percentages,
        "columns_with_missing": columns_with_missing,
        "has_duplicates": has_duplicates,
        "issues": issues,
        "suggested_action": "Auto Clean recommended" if (score < 95) else "No cleaning required"
    }

def auto_clean_dataset(df: pd.DataFrame) -> Tuple[pd.DataFrame, Dict[str, Any]]:
    # Remove duplicates
    cleaned_df = df.drop_duplicates().copy()
    duplicates_removed = len(df) - len(cleaned_df)
    
    imputed_columns = []
    
    # Handle missing values
    for col in cleaned_df.columns:
        null_count = cleaned_df[col].isnull().sum()
        if null_count > 0:
            if pd.api.types.is_numeric_dtype(cleaned_df[col]):
                # Impute numeric with mean
                mean_val = cleaned_df[col].mean()
                if pd.notna(mean_val):
                    cleaned_df[col] = cleaned_df[col].fillna(mean_val)
                    imputed_columns.append({"column": col, "method": "mean", "value": float(mean_val)})
                else:
                    cleaned_df[col] = cleaned_df[col].fillna(0)
                    imputed_columns.append({"column": col, "method": "zero_fallback", "value": 0.0})
            else:
                # Impute categorical with mode
                mode_series = cleaned_df[col].mode()
                if not mode_series.empty:
                    mode_val = mode_series.iloc[0]
                    cleaned_df[col] = cleaned_df[col].fillna(mode_val)
                    imputed_columns.append({"column": col, "method": "mode", "value": str(mode_val)})
                else:
                    cleaned_df[col] = cleaned_df[col].fillna("Unknown")
                    imputed_columns.append({"column": col, "method": "mode_fallback", "value": "Unknown"})
                    
    changes = {
        "duplicates_removed": duplicates_removed,
        "imputed_columns": imputed_columns,
        "original_rows": len(df),
        "cleaned_rows": len(cleaned_df)
    }
    
    return cleaned_df, changes

def get_manual_preview(df: pd.DataFrame, limit: int = 10) -> Dict[str, Any]:
    preview_df = df.head(limit).copy()
    
    # Replace NaN/None values with None/empty string for JSON compatibility
    preview_df = preview_df.astype(object).where(pd.notnull(preview_df), None)
    records = preview_df.to_dict(orient="records")
    
    return {
        "columns": list(df.columns),
        "total_rows": len(df),
        "preview_rows": records
    }
