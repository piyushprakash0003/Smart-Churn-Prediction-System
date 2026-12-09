"""
Mock Backend Router
Replaces the Spring Boot backend endpoints so the frontend works
without needing Java/Maven. Uses simple in-memory storage.
"""
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Any
from datetime import datetime, timezone
import uuid
import hashlib

router = APIRouter(prefix="/api", tags=["Mock Backend"])

# ── In-memory stores ──────────────────────────────────────────────
_USERS: Dict[str, dict] = {}
_CUSTOMERS: Dict[str, dict] = {}
_ALERTS: List[dict] = []
_DATASETS: Dict[str, dict] = {}

# ── Pre-seed a demo user ─────────────────────────────────────────
_DEMO_USER = {
    "id": "demo-user-001",
    "email": "demo@retainai.com",
    "password": hashlib.sha256("password123".encode()).hexdigest(),
    "fullName": "Demo User",
    "company": "RetainAI Demo",
    "roles": ["ROLE_USER", "ROLE_ADMIN"],
    "country": "US",
    "region": "California",
    "preferredLanguage": "en",
    "timezone": "America/Los_Angeles",
    "currency": "USD",
    "dateFormat": "MM/dd/yyyy",
    "mobileNumber": "+1234567890",
    "autoDetectLocation": True,
    "createdAt": datetime.now(timezone.utc).isoformat(),
    "token": "mock-jwt-token-" + uuid.uuid4().hex[:16],
}
_USERS[_DEMO_USER["email"]] = _DEMO_USER


# ── Pydantic models ──────────────────────────────────────────────
class LoginRequest(BaseModel):
    email: str
    password: str

class RegisterRequest(BaseModel):
    email: str
    password: str
    fullName: str
    company: Optional[str] = ""
    role: Optional[str] = "ROLE_USER"
    country: Optional[str] = ""
    region: Optional[str] = ""
    preferredLanguage: Optional[str] = "en"
    mobileNumber: Optional[str] = ""
    autoDetectLocation: Optional[bool] = True

class CustomerRequest(BaseModel):
    name: Optional[str] = ""
    email: Optional[str] = ""
    phone: Optional[str] = ""
    tenure: Optional[float] = 0
    monthlyCharges: Optional[float] = 0
    totalCharges: Optional[float] = 0
    contract: Optional[int] = 0
    internetService: Optional[int] = 0
    status: Optional[str] = "ACTIVE"


# ── Auth Endpoints ───────────────────────────────────────────────
@router.post("/auth/login")
def login(req: LoginRequest):
    user = _USERS.get(req.email)
    if not user:
        raise HTTPException(status_code=401, detail="Invalid credentials")
    pw_hash = hashlib.sha256(req.password.encode()).hexdigest()
    if user["password"] != pw_hash:
        raise HTTPException(status_code=401, detail="Invalid credentials")
    return {
        **{k: v for k, v in user.items() if k != "password"},
        "token": user["token"],
    }

@router.post("/auth/register")
def register(req: RegisterRequest):
    if req.email in _USERS:
        raise HTTPException(status_code=400, detail="Email already registered")
    token = "mock-jwt-token-" + uuid.uuid4().hex[:16]
    user = {
        "id": str(uuid.uuid4()),
        "email": req.email,
        "password": hashlib.sha256(req.password.encode()).hexdigest(),
        "fullName": req.fullName,
        "company": req.company,
        "roles": [req.role or "ROLE_USER"],
        "country": req.country,
        "region": req.region,
        "preferredLanguage": req.preferredLanguage,
        "timezone": "UTC",
        "currency": "USD",
        "dateFormat": "MM/dd/yyyy",
        "mobileNumber": req.mobileNumber,
        "autoDetectLocation": req.autoDetectLocation,
        "createdAt": datetime.now(timezone.utc).isoformat(),
        "token": token,
    }
    _USERS[req.email] = user
    return {k: v for k, v in user.items() if k != "password"}


# ── Localization Endpoints ───────────────────────────────────────
@router.get("/localization/countries")
def get_countries():
    return [
        {"code": "US", "name": "United States", "flag": "🇺🇸"},
        {"code": "GB", "name": "United Kingdom", "flag": "🇬🇧"},
        {"code": "IN", "name": "India", "flag": "🇮🇳"},
        {"code": "DE", "name": "Germany", "flag": "🇩🇪"},
        {"code": "FR", "name": "France", "flag": "🇫🇷"},
        {"code": "JP", "name": "Japan", "flag": "🇯🇵"},
        {"code": "AU", "name": "Australia", "flag": "🇦🇺"},
        {"code": "CA", "name": "Canada", "flag": "🇨🇦"},
        {"code": "BR", "name": "Brazil", "flag": "🇧🇷"},
        {"code": "SG", "name": "Singapore", "flag": "🇸🇬"},
    ]

@router.get("/localization/regions/{country_code}")
def get_regions(country_code: str):
    regions_map = {
        "US": ["California", "Texas", "New York", "Florida", "Illinois", "Washington", "Massachusetts"],
        "GB": ["England", "Scotland", "Wales", "Northern Ireland"],
        "IN": ["Maharashtra", "Karnataka", "Tamil Nadu", "Delhi", "Telangana", "Gujarat"],
        "DE": ["Bavaria", "Berlin", "Hamburg", "Hesse", "Saxony"],
        "FR": ["Île-de-France", "Provence", "Normandy", "Brittany"],
        "JP": ["Tokyo", "Osaka", "Kyoto", "Hokkaido"],
        "AU": ["New South Wales", "Victoria", "Queensland", "Western Australia"],
        "CA": ["Ontario", "Quebec", "British Columbia", "Alberta"],
        "BR": ["São Paulo", "Rio de Janeiro", "Minas Gerais"],
        "SG": ["Central", "East", "West", "North", "North-East"],
    }
    return regions_map.get(country_code, [])

@router.get("/localization/languages")
def get_languages():
    return {
        "en": "English",
        "es": "Spanish",
        "fr": "French",
        "de": "German",
        "pt": "Portuguese",
        "ja": "Japanese",
        "hi": "Hindi",
        "zh": "Chinese",
    }

@router.post("/localization/detect-location")
def detect_location(data: dict = {}):
    return {"country": "US", "region": "California"}


# ── Dashboard Endpoints ──────────────────────────────────────────
@router.get("/dashboard/stats")
def dashboard_stats():
    total = len(_CUSTOMERS)
    active = sum(1 for c in _CUSTOMERS.values() if c.get("status") == "ACTIVE")
    high_risk = sum(1 for c in _CUSTOMERS.values() if (c.get("churnProbability") or 0) > 0.65)
    medium_risk = sum(1 for c in _CUSTOMERS.values() if 0.35 <= (c.get("churnProbability") or 0) <= 0.65)
    revenue = sum(c.get("monthlyCharges", 0) for c in _CUSTOMERS.values())
    at_risk_revenue = sum(
        c.get("monthlyCharges", 0) for c in _CUSTOMERS.values()
        if (c.get("churnProbability") or 0) > 0.5
    )
    return {
        "totalCustomers": total,
        "activeCustomers": active,
        "highRiskCustomers": high_risk,
        "mediumRiskCustomers": medium_risk,
        "monthlyChurnRate": round(high_risk / max(total, 1) * 100, 1),
        "totalRevenue": round(revenue, 2),
        "revenueAtRisk": round(at_risk_revenue, 2),
        "churnTrend": [
            {"month": "Jan", "rate": 4.2},
            {"month": "Feb", "rate": 3.8},
            {"month": "Mar", "rate": 5.1},
            {"month": "Apr", "rate": 4.5},
            {"month": "May", "rate": 3.9},
        ],
        "riskDistribution": {
            "LOW": total - high_risk - medium_risk,
            "MEDIUM": medium_risk,
            "HIGH": high_risk,
        },
    }


# ── Customer CRUD Endpoints ──────────────────────────────────────
@router.get("/customers")
def list_customers():
    return list(_CUSTOMERS.values())

@router.post("/customers")
def create_customer(req: CustomerRequest):
    cid = str(uuid.uuid4())[:8].upper()
    customer = {
        "id": cid,
        "customerId": cid,
        "name": req.name,
        "email": req.email,
        "phone": req.phone,
        "tenure": req.tenure,
        "monthlyCharges": req.monthlyCharges,
        "totalCharges": req.totalCharges,
        "contract": req.contract,
        "internetService": req.internetService,
        "status": req.status or "ACTIVE",
        "churnProbability": 0,
        "riskLevel": "LOW",
        "recommendations": [],
        "shapExplanation": [],
        "createdAt": datetime.now(timezone.utc).isoformat(),
    }
    _CUSTOMERS[cid] = customer
    return customer

@router.get("/customers/{customer_id}")
def get_customer(customer_id: str):
    c = _CUSTOMERS.get(customer_id)
    if not c:
        raise HTTPException(status_code=404, detail="Customer not found")
    return c

@router.put("/customers/{customer_id}")
def update_customer(customer_id: str, req: CustomerRequest):
    c = _CUSTOMERS.get(customer_id)
    if not c:
        raise HTTPException(status_code=404, detail="Customer not found")
    c.update({k: v for k, v in req.model_dump().items() if v is not None})
    return c

@router.patch("/customers/{customer_id}")
def patch_customer(customer_id: str, data: dict):
    c = _CUSTOMERS.get(customer_id)
    if not c:
        raise HTTPException(status_code=404, detail="Customer not found")
    c.update(data)
    return c

@router.delete("/customers/{customer_id}")
def delete_customer(customer_id: str):
    if customer_id not in _CUSTOMERS:
        raise HTTPException(status_code=404, detail="Customer not found")
    del _CUSTOMERS[customer_id]
    return {"message": "Customer deleted"}

@router.post("/customers/bulk-import")
def bulk_import(data: List[dict]):
    created = []
    for item in data:
        cid = str(uuid.uuid4())[:8].upper()
        customer = {"id": cid, "customerId": cid, **item, "createdAt": datetime.now(timezone.utc).isoformat()}
        _CUSTOMERS[cid] = customer
        created.append(customer)
    return created


# ── Alert Endpoints ──────────────────────────────────────────────
@router.get("/alerts")
def get_alerts():
    return _ALERTS

@router.get("/alerts/unread")
def get_unread_alerts():
    return [a for a in _ALERTS if not a.get("read")]

@router.put("/alerts/mark-all-read")
def mark_all_read():
    for a in _ALERTS:
        a["read"] = True
    return {"message": "All alerts marked as read"}

@router.put("/alerts/{alert_id}/read")
def mark_read(alert_id: str):
    for a in _ALERTS:
        if a.get("id") == alert_id:
            a["read"] = True
            return a
    raise HTTPException(status_code=404, detail="Alert not found")

@router.delete("/alerts/{alert_id}")
def dismiss_alert(alert_id: str):
    global _ALERTS
    _ALERTS = [a for a in _ALERTS if a.get("id") != alert_id]
    return {"message": "Alert dismissed"}


# ── Chatbot Proxy ────────────────────────────────────────────────
@router.post("/chatbot/message")
def chatbot_message(data: dict):
    """Proxy chatbot to the RAG service"""
    from app.services.rag_service import chat
    try:
        message = data.get("message", "")
        session_id = data.get("sessionId", "")
        result = chat(message, session_id)
        return result
    except Exception as e:
        return {"answer": f"Sorry, I encountered an error: {str(e)}", "sources": []}


# ── ML Proxy ─────────────────────────────────────────────────────
@router.post("/ml/predict/single")
def ml_predict_single(data: dict):
    from app.services.ml_service import predict
    try:
        result = predict(data)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# ── Analytics ────────────────────────────────────────────────────
@router.get("/analytics/advanced")
def advanced_analytics():
    return {
        "churnByContract": [
            {"contract": "Month-to-month", "churnRate": 42.7},
            {"contract": "One year", "churnRate": 11.3},
            {"contract": "Two year", "churnRate": 2.8},
        ],
        "churnByTenure": [
            {"range": "0-12 months", "churnRate": 47.4},
            {"range": "13-24 months", "churnRate": 28.6},
            {"range": "25-48 months", "churnRate": 15.2},
            {"range": "49+ months", "churnRate": 6.8},
        ],
        "revenueImpact": {
            "retained": 125000,
            "atRisk": 45000,
            "churned": 18000,
        },
    }


# ── Dataset Endpoints ────────────────────────────────────────────
@router.get("/datasets/my-datasets")
def get_my_datasets():
    return list(_DATASETS.values())

@router.delete("/datasets/{dataset_id}")
def delete_dataset(dataset_id: str):
    if dataset_id in _DATASETS:
        del _DATASETS[dataset_id]
    return {"message": "Dataset deleted"}
