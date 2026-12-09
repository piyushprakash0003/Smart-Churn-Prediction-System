from fastapi import APIRouter, UploadFile, File, HTTPException, Form
from app.services.data_service import process_csv
from app.services.ml_service import analyze_csv_columns, train_and_save
from app.services.quality_service import calculate_quality_score, auto_clean_dataset, get_manual_preview
from typing import List, Optional
import os
import tempfile
import io
import pandas as pd

router = APIRouter(prefix="/upload", tags=["Upload"])
_LATEST_DATASET: dict = {}

@router.post("/csv")
async def upload_csv(
    file: UploadFile = File(...),
    custom_features: Optional[str] = Form(None),  # JSON string of feature list
    target_column: Optional[str] = Form(None)
):
    filename = (file.filename or "").strip()
    if not filename.lower().endswith(".csv"):
        raise HTTPException(status_code=400, detail=f"Only CSV files are accepted. Received: '{filename or 'unknown'}'")

    content = await file.read()

    # Parse custom features if provided
    features_list = None
    if custom_features:
        try:
            import json
            features_list = json.loads(custom_features)
        except:
            raise HTTPException(status_code=400, detail="Invalid custom_features format")

    try:
        payload = process_csv(content, custom_features=features_list, target_column=target_column)
        # Cache latest uploaded dataset for upload-once flow.
        try:
            df = pd.read_csv(io.BytesIO(content))
            _LATEST_DATASET["file_bytes"] = content
            _LATEST_DATASET["filename"] = filename
            _LATEST_DATASET["rows"] = int(len(df))
            _LATEST_DATASET["columns"] = int(len(df.columns))
            _LATEST_DATASET["column_names"] = [str(c) for c in df.columns]
            _LATEST_DATASET["target_column"] = target_column
            _LATEST_DATASET["custom_features"] = features_list or []
        except Exception:
            # Keep prediction success even if metadata extraction fails.
            pass
        return {
            "status": "success",
            **payload,
        }
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/analyze-columns")
async def analyze_csv(file: UploadFile = File(...)):
    """Analyze CSV structure and suggest features"""
    filename = (file.filename or "").strip()
    if not filename.lower().endswith(".csv"):
        raise HTTPException(status_code=400, detail=f"Only CSV files are accepted. Received: '{filename or 'unknown'}'")

    # Save file temporarily for analysis
    with tempfile.NamedTemporaryFile(suffix=".csv", delete=False) as temp_file:
        content = await file.read()
        temp_file.write(content)
        temp_path = temp_file.name

    try:
        analysis = analyze_csv_columns(temp_path)
        return {
            "status": "success",
            "analysis": analysis
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        os.unlink(temp_path)

@router.post("/train")
async def train_model(
    file: UploadFile = File(...),
    custom_features: Optional[str] = Form(None),
    target_column: Optional[str] = Form("Churn")
):
    """Train model with uploaded CSV"""
    filename = (file.filename or "").strip()
    if not filename.lower().endswith(".csv"):
        raise HTTPException(status_code=400, detail=f"Only CSV files are accepted. Received: '{filename or 'unknown'}'")

    # Save file temporarily for training
    with tempfile.NamedTemporaryFile(suffix=".csv", delete=False) as temp_file:
        content = await file.read()
        temp_file.write(content)
        temp_path = temp_file.name

    # Parse custom features
    features_list = None
    if custom_features:
        try:
            import json
            features_list = json.loads(custom_features)
        except:
            raise HTTPException(status_code=400, detail="Invalid custom_features format")

    try:
        model, explainer, scaler, metadata = train_and_save(temp_path, custom_features=features_list, target_column=target_column)
        return {
            "status": "success",
            "message": "Model trained successfully",
            "metadata": metadata
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        os.unlink(temp_path)


@router.post("")
async def upload_and_store(
    file: UploadFile = File(...),
    custom_features: Optional[str] = Form(None),
    target_column: Optional[str] = Form(None),
):
    """
    Alias endpoint for workflow: POST /upload -> store + process dataset.
    """
    return await upload_csv(file=file, custom_features=custom_features, target_column=target_column)


@router.get("/dataset")
async def get_stored_dataset():
    """
    Return info for latest uploaded dataset in this service session.
    """
    if not _LATEST_DATASET.get("file_bytes"):
        raise HTTPException(status_code=404, detail="No dataset uploaded yet.")
    return {
        "status": "success",
        "dataset": {
            "filename": _LATEST_DATASET.get("filename"),
            "rows": _LATEST_DATASET.get("rows"),
            "columns": _LATEST_DATASET.get("columns"),
            "column_names": _LATEST_DATASET.get("column_names", []),
            "target_column": _LATEST_DATASET.get("target_column"),
            "custom_features": _LATEST_DATASET.get("custom_features", []),
        }
    }


@router.post("/analyze")
async def analyze_stored_dataset(
    custom_features: Optional[str] = None,
    target_column: Optional[str] = None,
):
    """
    Analyze using previously uploaded dataset (no file required).
    Accepts params as query string or form fields.
    """
    if not _LATEST_DATASET.get("file_bytes"):
        raise HTTPException(status_code=404, detail="No dataset uploaded yet.")

    features_list = None
    if custom_features:
        try:
            import json
            features_list = json.loads(custom_features)
        except Exception:
            raise HTTPException(status_code=400, detail="Invalid custom_features format")

    final_target = target_column if target_column is not None else _LATEST_DATASET.get("target_column")
    final_features = features_list if features_list is not None else _LATEST_DATASET.get("custom_features")

    try:
        payload = process_csv(
            _LATEST_DATASET["file_bytes"],
            custom_features=final_features,
            target_column=final_target
        )
        return {"status": "success", **payload}
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/quality")
async def check_quality(file: Optional[UploadFile] = File(None)):
    """Analyze data quality of uploaded CSV or cached dataset"""
    content = None
    if file:
        filename = (file.filename or "").strip()
        if not filename.lower().endswith(".csv"):
            raise HTTPException(status_code=400, detail="Only CSV files are accepted.")
        content = await file.read()
        
        # Cache basic info
        try:
            df = pd.read_csv(io.BytesIO(content))
            _LATEST_DATASET["file_bytes"] = content
            _LATEST_DATASET["filename"] = filename
            _LATEST_DATASET["rows"] = int(len(df))
            _LATEST_DATASET["columns"] = int(len(df.columns))
            _LATEST_DATASET["column_names"] = [str(c) for c in df.columns]
        except Exception as e:
            raise HTTPException(status_code=400, detail=f"Failed to parse CSV: {str(e)}")
    else:
        if not _LATEST_DATASET.get("file_bytes"):
            raise HTTPException(status_code=404, detail="No dataset uploaded yet. Please upload a file.")
        content = _LATEST_DATASET["file_bytes"]
        
    try:
        df = pd.read_csv(io.BytesIO(content))
        report = calculate_quality_score(df)
        return {
            "status": "success",
            "report": report
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/clean")
async def clean_dataset(file: Optional[UploadFile] = File(None)):
    """Automatically clean uploaded CSV or cached dataset and cache the cleaned version"""
    content = None
    filename = "dataset.csv"
    if file:
        filename = (file.filename or "").strip()
        if not filename.lower().endswith(".csv"):
            raise HTTPException(status_code=400, detail="Only CSV files are accepted.")
        content = await file.read()
    else:
        if not _LATEST_DATASET.get("file_bytes"):
            raise HTTPException(status_code=404, detail="No dataset uploaded yet. Please upload a file.")
        content = _LATEST_DATASET["file_bytes"]
        filename = _LATEST_DATASET.get("filename", "dataset.csv")
        
    try:
        df = pd.read_csv(io.BytesIO(content))
        cleaned_df, changes = auto_clean_dataset(df)
        
        # Convert cleaned df back to bytes
        cleaned_bytes = cleaned_df.to_csv(index=False).encode('utf-8')
        
        # Cache the cleaned dataset as the latest
        _LATEST_DATASET["file_bytes"] = cleaned_bytes
        _LATEST_DATASET["filename"] = filename
        _LATEST_DATASET["rows"] = int(len(cleaned_df))
        _LATEST_DATASET["columns"] = int(len(cleaned_df.columns))
        _LATEST_DATASET["column_names"] = [str(c) for c in cleaned_df.columns]
        
        # Recalculate new quality score
        new_report = calculate_quality_score(cleaned_df)
        
        return {
            "status": "success",
            "message": "Dataset cleaned and cached successfully",
            "changes": changes,
            "new_report": new_report
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/preview")
async def preview_dataset(limit: int = 10):
    """Get a preview of the cached dataset for manual review"""
    if not _LATEST_DATASET.get("file_bytes"):
        raise HTTPException(status_code=404, detail="No dataset uploaded yet. Please upload a file.")
    
    try:
        df = pd.read_csv(io.BytesIO(_LATEST_DATASET["file_bytes"]))
        preview = get_manual_preview(df, limit)
        return {
            "status": "success",
            "preview": preview
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
