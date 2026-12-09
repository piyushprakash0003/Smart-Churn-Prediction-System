from fastapi import APIRouter, HTTPException
from app.models.schemas import CustomerFeatures, PredictionResponse, BatchPredictionRequest
from app.services.ml_service import predict
from app.services.data_service import retrain_model
import os

router = APIRouter(prefix="/predict", tags=["Prediction"])

@router.post("/single", response_model=PredictionResponse)
def predict_single(customer: CustomerFeatures):
    try:
        result = predict(customer.model_dump())
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/batch")
def predict_batch(request: BatchPredictionRequest):
    results = []
    for customer in request.customers:
        try:
            result = predict(customer)
            results.append({"status": "success", **result})
        except Exception as e:
            results.append({"status": "error", "error": str(e)})
    return {"results": results, "total": len(results)}

@router.post("/train")
def train_model():
    csv_path = os.path.join(os.path.dirname(__file__), "../../data/telco.csv")
    if not os.path.exists(csv_path):
        raise HTTPException(status_code=404, detail="Training data not found at data/telco.csv")
    result = retrain_model(csv_path)
    return result
