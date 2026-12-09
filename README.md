# AI-Powered Customer Retention Platform

A production-grade SaaS platform for predicting, understanding, and preventing customer churn.

---

## Architecture

```
retention-platform/
├── ml-service/     Python FastAPI  → port 8000  (ML + SHAP + RAG + Groq)
├── backend/        Spring Boot     → port 8080  (Auth + Business Logic + MongoDB)
└── frontend/       React + Vite    → port 3000  (UI)
```

---

## Quick Start

### Prerequisites
- Python 3.10+
- Node.js 18+
- Java 21 + Maven
- MongoDB running on localhost:27017

### 1. ML Service
```bash
cd ml-service
pip3 install -r requirements.txt
python3 run.py
# API docs: http://localhost:8000/docs
```

### 2. Backend (Spring Boot)
```bash
cd backend
# Edit src/main/resources/application.properties — set JWT secret
mvn spring-boot:run
```

### 3. Frontend
```bash
cd frontend
npm install
npm run dev
# Open: http://localhost:3000
```

### Or use the startup script (ML + Frontend only):
```bash
chmod +x start.sh && ./start.sh
```

---

## Environment Variables

### ML Service (`ml-service/.env`)
| Variable | Description |
|---|---|
| `GROQ_API_KEY` | Get from https://console.groq.com |
| `MONGO_URI` | MongoDB connection string |

### Backend (`application.properties`)
| Property | Description |
|---|---|
| `app.jwt.secret` | Min 32-char secret key |
| `app.ml.service.url` | ML service URL (default: http://localhost:8000) |

---

## API Reference

### ML Service (FastAPI)
| Method | Endpoint | Description |
|---|---|---|
| POST | `/predict/single` | Predict churn for one customer |
| POST | `/predict/batch` | Batch prediction |
| POST | `/upload/csv` | Upload CSV for bulk prediction |
| POST | `/chat/` | RAG chatbot query |
| POST | `/predict/train` | Retrain model |

### Backend (Spring Boot)
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/api/auth/register` | Public | Register user |
| POST | `/api/auth/login` | Public | Login |
| GET | `/api/dashboard/stats` | JWT | Dashboard KPIs |
| GET | `/api/customers` | JWT | List customers |
| POST | `/api/customers` | JWT | Add + predict customer |
| PUT | `/api/customers/{id}` | JWT | Update + re-predict |
| DELETE | `/api/customers/{id}` | JWT | Delete customer |
| GET | `/api/alerts` | JWT | All alerts |
| PUT | `/api/alerts/mark-all-read` | JWT | Mark all read |
| POST | `/api/ml/chat` | JWT | Proxied chatbot |

---

## MongoDB Schema

### `users`
```json
{ "email", "password" (bcrypt), "fullName", "company", "roles": ["ROLE_ADMIN"|"ROLE_USER"], "createdAt" }
```

### `customers`
```json
{ "customerId", "name", "email", "tenure", "monthlyCharges", "totalCharges",
  "contract" (0-2), "internetService" (0-2), "churnProbability", "riskLevel",
  "shapExplanation", "recommendations", "tenantId", "createdAt" }
```

### `alerts`
```json
{ "customerId", "customerName", "type": "HIGH_RISK", "message",
  "riskLevel", "churnProbability", "read", "tenantId", "createdAt" }
```

---

## Features

| Feature | Status |
|---|---|
| JWT Auth (login/register/roles) | ✅ |
| Churn Prediction (GradientBoosting) | ✅ |
| SHAP Explainable AI | ✅ |
| AI Recommendations Engine | ✅ |
| RAG Chatbot (Groq LLM + FAISS) | ✅ |
| Dashboard with KPIs + Charts | ✅ |
| Customer CRUD + History | ✅ |
| Smart Alerts System | ✅ |
| CSV Batch Upload | ✅ |
| Dark / Light Mode | ✅ |
| Analytics Page (Scatter, Radar) | ✅ |
| Multi-tenant (tenantId isolation) | ✅ |
| Mobile Responsive | ✅ |

---

## ML Model

- Algorithm: Gradient Boosting Classifier
- Accuracy: ~78% on Telco dataset
- Features: tenure, MonthlyCharges, TotalCharges, Contract, InternetService
- Explainability: SHAP TreeExplainer
- Risk Levels: LOW (<35%), MEDIUM (35-65%), HIGH (>65%)
