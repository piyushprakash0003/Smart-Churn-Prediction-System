# AI-Powered Customer Retention Platform - Codebase Analysis

**Date:** April 16, 2026 | **Version:** 1.0.0

---

## 1. ARCHITECTURE & TECH STACK

### Overall Architecture
A production-grade SaaS platform with a **3-tier microservices architecture**:

```
┌─────────────────────────────────────────────────────────────┐
│                    Frontend (React + Vite)                  │
│                      Port 3000                              │
└──────────────────────┬──────────────────────────────────────┘
                       │
         ┌─────────────┴──────────────┐
         │                            │
    ┌────▼─────────┐        ┌────────▼────────┐
    │   Backend    │        │   ML Service    │
    │ Spring Boot  │        │   FastAPI       │
    │  Port 8080   │        │   Port 8000     │
    └────┬─────────┘        └────────┬────────┘
         │                           │
         └──────────────┬────────────┘
                        │
                   ┌────▼─────┐
                   │  MongoDB  │
                   │ Port 27017│
                   └───────────┘
```

### Tech Stack Details

| Component | Technology | Version | Key Libraries |
|-----------|-----------|---------|--------------|
| **Frontend** | React | 18.3.1 | React Router 6.26.2, Axios 1.7.7, Recharts 2.12.7, Framer Motion, Zustand 5.0.0, Tailwind CSS 3.4.13, Vite 5.4.8 |
| **Backend** | Spring Boot | 3.3.4 (Java 21) | Spring Data MongoDB, Spring Security, JJWT 0.12.6, WebFlux, Validation |
| **ML Service** | Python + FastAPI | 3.10+ | FastAPI 0.115.0, scikit-learn 1.5.2, SHAP 0.46.0, FAISS 1.8.0, sentence-transformers 3.1.1, Groq API, Pandas, Joblib |
| **Database** | MongoDB | - | Spring Data MongoDB for ORM, PyMongo 4.9.1 for ML service |
| **AI/ML** | Multiple | - | Gradient Boosting Classifier, SHAP (TreeExplainer), RAG (FAISS + embeddings), Groq LLM |

---

## 2. IMPLEMENTED FEATURES

### ✅ Core Features

#### **2.1 Authentication & Authorization**
- **Location:** [backend/src/main/java/com/retention/controller/AuthController.java](backend/src/main/java/com/retention/controller/AuthController.java)
- **Service:** [backend/src/main/java/com/retention/service/AuthService.java](backend/src/main/java/com/retention/service/AuthService.java)
- **Features:**
  - User registration with validation
  - JWT-based login (JJWT library, 24-hour expiration)
  - Password encryption (BCrypt)
  - Role-based access control (ADMIN, USER)
  - Stateless session management

#### **2.2 Customer Management**
- **Location:** [backend/src/main/java/com/retention/controller/CustomerController.java](backend/src/main/java/com/retention/controller/CustomerController.java)
- **Service:** [backend/src/main/java/com/retention/service/CustomerService.java](backend/src/main/java/com/retention/service/CustomerService.java)
- **Model:** [backend/src/main/java/com/retention/model/Customer.java](backend/src/main/java/com/retention/model/Customer.java)
- **Features:**
  - CRUD operations (Create, Read, Update, Delete)
  - Bulk import with CSV processing
  - Customer status management (ACTIVE, CHURNED, etc.)
  - Customer search and filtering
  - Prediction history tracking
  - Multi-tenant support (tenant isolation via `tenantId`)

#### **2.3 ML-Powered Churn Prediction**
- **ML Service:** [ml-service/app/main.py](ml-service/app/main.py)
- **Model:** [ml-service/app/services/ml_service.py](ml-service/app/services/ml_service.py)
- **Features:**
  - Gradient Boosting Classifier model (200 estimators, depth 4)
  - Trained on Telco dataset ([ml-service/data/telco.csv](ml-service/data/telco.csv))
  - Single and batch predictions
  - Configurable feature set: `tenure`, `MonthlyCharges`, `TotalCharges`, `Contract`, `InternetService`
  - Risk level classification: LOW (<35%), MEDIUM (35-65%), HIGH (>65%)
  - Confidence score calculation
  - Model persistence with Joblib
  - Online model retraining via `/predict/train` endpoint

#### **2.4 SHAP Explainability**
- **Location:** [ml-service/app/services/ml_service.py](ml-service/app/services/ml_service.py) (lines 1-60)
- **Features:**
  - TreeExplainer for Gradient Boosting model
  - Feature importance visualization data
  - Business-friendly explanations
  - Persisted explainer models
  - Integration with prediction responses

#### **2.5 RAG-Based Chatbot**
- **Location:** [ml-service/app/routers/chatbot.py](ml-service/app/routers/chatbot.py)
- **Service:** [ml-service/app/services/rag_service.py](ml-service/app/services/rag_service.py)
- **Features:**
  - FAISS vector database for semantic search
  - Sentence-transformers (all-MiniLM-L6-v2) for embeddings
  - Groq LLM integration (llama-3.3-70b-versatile)
  - Built-in knowledge base with 8 default business rules
  - Session-based conversations
  - Context-aware responses with platform statistics
  - Knowledge base rebuilding capability
  - Backend proxy: [backend/src/main/java/com/retention/controller/ChatbotController.java](backend/src/main/java/com/retention/controller/ChatbotController.java)

#### **2.6 Alert System**
- **Location:** [backend/src/main/java/com/retention/model/Alert.java](backend/src/main/java/com/retention/model/Alert.java)
- **Service:** [backend/src/main/java/com/retention/service/AlertService.java](backend/src/main/java/com/retention/service/AlertService.java)
- **Features:**
  - Automatic alert generation for high-risk customers
  - Alert types: CHURN_RISK, OFFER_RECOMMENDED, etc.
  - Mark as read functionality
  - Unread alerts preview
  - Tenant-specific alert isolation

#### **2.7 Dashboard & Analytics**
- **Frontend Pages:**
  - [frontend/src/pages/DashboardPage.jsx](frontend/src/pages/DashboardPage.jsx) - KPI overview
  - [frontend/src/pages/AnalyticsPage.jsx](frontend/src/pages/AnalyticsPage.jsx) - Advanced analytics
- **Metrics Provided:**
  - Total customers count
  - Active customers
  - High-risk customer count
  - Monthly churn rate
  - Revenue at risk
  - Total revenue
  - Churn trend visualization
  - Risk distribution (pie chart)

#### **2.8 CSV Upload & Bulk Prediction**
- **Endpoint:** [ml-service/app/routers/upload.py](ml-service/app/routers/upload.py)
- **Service:** [ml-service/app/services/data_service.py](ml-service/app/services/data_service.py)
- **Features:**
  - CSV file validation
  - Dynamic column mapping with aliases
  - Data normalization and cleaning
  - Automatic category encoding
  - Batch prediction
  - JSON response with prediction results

---

## 3. DATABASE SCHEMA

### MongoDB Collections

#### **3.1 `users` Collection**
```javascript
{
  _id: ObjectId,
  email: String (unique, indexed),
  password: String (BCrypt hashed),
  fullName: String,
  company: String,
  roles: [String],              // ["USER", "ADMIN"]
  active: Boolean (default: true),
  createdAt: ISODate,
  lastLogin: ISODate
}
```
**File:** [backend/src/main/java/com/retention/model/User.java](backend/src/main/java/com/retention/model/User.java)

#### **3.2 `customers` Collection**
```javascript
{
  _id: ObjectId,
  customerId: String (unique, indexed),
  name: String,
  email: String,
  phone: String,
  tenure: Number,
  monthlyCharges: Number,
  totalCharges: Number,
  contract: Integer (0=month-to-month, 1=one year, 2=two year),
  internetService: Integer (0=DSL, 1=Fiber, 2=None),
  
  // Prediction Results
  churnProbability: Number (0-1),
  churnPrediction: Boolean,
  riskLevel: String (LOW|MEDIUM|HIGH),
  confidenceScore: Number (0-1),
  businessExplanation: String,
  shapExplanation: [{
    feature: String,
    importance: Number,
    value: Number
  }],
  recommendations: [String],
  
  // Metadata
  status: String (default: "ACTIVE"),
  tenantId: String (indexed),    // For multi-tenancy
  createdAt: ISODate,
  updatedAt: ISODate,
  lastPredictedAt: ISODate,
  predictionHistory: [{
    timestamp: ISODate,
    churnProbability: Number,
    riskLevel: String,
    modelVersion: String
  }]
}
```
**File:** [backend/src/main/java/com/retention/model/Customer.java](backend/src/main/java/com/retention/model/Customer.java)

#### **3.3 `alerts` Collection**
```javascript
{
  _id: ObjectId,
  customerId: String (indexed),
  customerName: String,
  type: String (CHURN_RISK|OFFER_RECOMMENDED),
  message: String,
  riskLevel: String (LOW|MEDIUM|HIGH),
  churnProbability: Number,
  read: Boolean (default: false),
  tenantId: String (indexed),
  createdAt: ISODate
}
```
**File:** [backend/src/main/java/com/retention/model/Alert.java](backend/src/main/java/com/retention/model/Alert.java)

### Database Configuration
- **URI:** `mongodb://localhost:27017/retention_platform`
- **Database:** `retention_platform`
- **ORM:** Spring Data MongoDB (backend), PyMongo (ML service)
- **File:** [backend/src/main/resources/application.properties](backend/src/main/resources/application.properties) (lines 4-6)

---

## 4. API ENDPOINTS

### Backend API (Spring Boot on port 8080)

#### **Authentication**
```
POST   /api/auth/register              (Public)    → Register new user
POST   /api/auth/login                 (Public)    → Login, returns JWT token
```
**Details:** [backend/src/main/java/com/retention/controller/AuthController.java](backend/src/main/java/com/retention/controller/AuthController.java)

#### **Customer Management**
```
GET    /api/customers                  (JWT)       → List all customers (tenant scoped)
POST   /api/customers                  (JWT)       → Create customer + predict
GET    /api/customers/{id}             (JWT)       → Get customer details
PUT    /api/customers/{id}             (JWT)       → Update customer + re-predict
PATCH  /api/customers/{id}             (JWT)       → Update customer status
DELETE /api/customers/{id}             (JWT)       → Delete customer
POST   /api/customers/bulk-import      (JWT)       → Bulk import & predict
```
**Details:** [backend/src/main/java/com/retention/controller/CustomerController.java](backend/src/main/java/com/retention/controller/CustomerController.java)

#### **Dashboard & Analytics**
```
GET    /api/dashboard/stats            (JWT)       → KPI statistics
GET    /api/analytics/advanced         (JWT)       → Advanced analytics (optional)
```
**Details:** [backend/src/main/java/com/retention/service/CustomerService.java](backend/src/main/java/com/retention/service/CustomerService.java) (lines 45-95)

#### **Alerts**
```
GET    /api/alerts                     (JWT)       → All alerts (tenant scoped)
GET    /api/alerts/unread              (JWT)       → Unread alerts preview
PUT    /api/alerts/mark-all-read       (JWT)       → Mark all as read
PUT    /api/alerts/{id}/read           (JWT)       → Mark single as read (optional)
DELETE /api/alerts/{id}                (JWT)       → Dismiss alert (optional)
```
**Details:** [backend/src/main/java/com/retention/service/AlertService.java](backend/src/main/java/com/retention/service/AlertService.java)

#### **Chatbot (Proxy)**
```
POST   /api/chatbot/message            (JWT)       → Send message to RAG chatbot
POST   /api/ml/chat                    (JWT)       → Direct ML service proxy
```
**Details:** [backend/src/main/java/com/retention/controller/ChatbotController.java](backend/src/main/java/com/retention/controller/ChatbotController.java)

#### **ML Service Proxy**
```
POST   /api/ml/predict/single          (JWT)       → Single prediction via ML service
```
**Details:** [backend/src/main/java/com/retention/controller/MlProxyController.java](backend/src/main/java/com/retention/controller/MlProxyController.java)

### ML Service API (FastAPI on port 8000)

#### **Prediction**
```
POST   /predict/single                 → Predict churn for one customer
POST   /predict/batch                  → Batch predictions for multiple customers
POST   /predict/train                  → Retrain model with telco.csv
```
**Details:** [ml-service/app/routers/prediction.py](ml-service/app/routers/prediction.py)

#### **Upload & Processing**
```
POST   /upload/csv                     → Upload CSV, predict batch, return results
```
**Details:** [ml-service/app/routers/upload.py](ml-service/app/routers/upload.py)

#### **Chatbot (RAG)**
```
POST   /chat/                          → Send message, get RAG-powered response
POST   /chat/rebuild-index             → Rebuild knowledge base
```
**Details:** [ml-service/app/routers/chatbot.py](ml-service/app/routers/chatbot.py)

#### **Health**
```
GET    /health                         → Service health check
GET    /docs                           → Swagger API documentation
```

---

## 5. FRONTEND COMPONENTS & PAGES

### Pages (Location: `frontend/src/pages/`)

| Page | File | Purpose |
|------|------|---------|
| **Login** | [LoginPage.jsx](frontend/src/pages/LoginPage.jsx) | User authentication |
| **Register** | [RegisterPage.jsx](frontend/src/pages/RegisterPage.jsx) | New user signup |
| **Dashboard** | [DashboardPage.jsx](frontend/src/pages/DashboardPage.jsx) | KPI overview, metrics, trends |
| **Customers** | [CustomersPage.jsx](frontend/src/pages/CustomersPage.jsx) | Customer list, search, filter, CRUD |
| **Customer Detail** | [CustomerDetailPage.jsx](frontend/src/pages/CustomerDetailPage.jsx) | Individual customer profile |
| **Prediction** | [PredictionPage.jsx](frontend/src/pages/PredictionPage.jsx) | CSV upload, batch prediction |
| **Chatbot** | [ChatbotPage.jsx](frontend/src/pages/ChatbotPage.jsx) | RAG chatbot interface |
| **Alerts** | [AlertsPage.jsx](frontend/src/pages/AlertsPage.jsx) | Alert management |
| **Analytics** | [AnalyticsPage.jsx](frontend/src/pages/AnalyticsPage.jsx) | Advanced analytics & reports |

### Components Structure

#### **Layout Components**
- [frontend/src/components/layout/AppLayout.jsx](frontend/src/components/layout/AppLayout.jsx) - Main app wrapper
- [frontend/src/components/layout/Sidebar.jsx](frontend/src/components/layout/Sidebar.jsx) - Navigation sidebar
- [frontend/src/components/layout/Topbar.jsx](frontend/src/components/layout/Topbar.jsx) - Header/topbar

#### **Feature Components**
- **Customers:** `[frontend/src/components/customers/CustomerForm.jsx](frontend/src/components/customers/CustomerForm.jsx)`, `[CustomerDetail.jsx](frontend/src/components/customers/CustomerDetail.jsx)`
- **Dashboard:** Empty (uses recharts inline)
- **Alerts:** Empty (state-based rendering)
- **Chatbot:** Empty (state-based rendering)
- **Prediction:** State-based file upload
- **Auth:** Auth components in `frontend/src/components/auth/`

#### **UI Components** (Location: `frontend/src/components/ui/`)
- `Card.jsx` - Card wrapper with animation
- `index.jsx` - Exported UI components:
  - `Button` - Primary button component
  - `Badge` - Status badges
  - `Modal` - Dialog component
  - `Input` - Text input
  - `Select` - Dropdown selector
  - `Spinner` - Loading spinner
  - `StatCard` - KPI stat card

### Styling & Libraries
- **CSS:** [frontend/src/index.css](frontend/src/index.css) - Tailwind globals
- **Charting:** Recharts (AreaChart, BarChart, PieChart)
- **Animation:** Framer Motion
- **Icons:** Lucide React
- **UI Framework:** Tailwind CSS + Radix UI components
- **State Management:** Zustand ([frontend/src/store/index.js](frontend/src/store/index.js))
- **Toast Notifications:** react-hot-toast
- **HTTP Client:** Axios with interceptors

### API Integration
- **Service:** [frontend/src/services/api.js](frontend/src/services/api.js)
- **Auth Integration:** JWT token management, auto-logout on 401/403
- **Error Handling:** Toast notifications for errors
- **Available APIs:**
  - `authApi` - login, register
  - `customerApi` - CRUD, stats, bulk import, advanced analytics
  - `alertApi` - get, mark read, dismiss
  - `chatbotApi` - send message
  - `mlApi` - predict single customer

---

## 6. ML MODELS & SERVICES

### ML Model Architecture

#### **Primary Model: Gradient Boosting Classifier**
- **Location:** [ml-service/app/services/ml_service.py](ml-service/app/services/ml_service.py)
- **Model File:** [ml-service/app/services/churn_model.joblib](ml-service/app/services/churn_model.joblib)
- **Configuration:**
  - Algorithm: GradientBoostingClassifier (scikit-learn)
  - Estimators: 200
  - Learning Rate: 0.1
  - Max Depth: 4
  - Random State: 42
  - Train/Test Split: 80/20
- **Features Used:** `tenure`, `MonthlyCharges`, `TotalCharges`, `Contract`, `InternetService`
- **Target:** Binary churn prediction (0=No, 1=Yes)
- **Training Data:** [ml-service/data/telco.csv](ml-service/data/telco.csv) (~7,000 customer records)
- **Output:** Probability (0-1), churn prediction (boolean)

#### **Explainability: SHAP (TreeExplainer)**
- **Explainer File:** [ml-service/app/services/shap_explainer.joblib](ml-service/app/services/shap_explainer.joblib)
- **Purpose:** Feature importance explanations for each prediction
- **Output:** SHAP values for each feature
- **Integration:** Automatically included in `/predict/single` and `/predict/batch` responses

#### **RAG Service (Retrieval-Augmented Generation)**
- **Service:** [ml-service/app/services/rag_service.py](ml-service/app/services/rag_service.py)
- **Components:**
  - **Embedder:** SentenceTransformer (all-MiniLM-L6-v2)
  - **Vector DB:** FAISS (Flat L2 index)
  - **LLM:** Groq API (llama-3.3-70b-versatile model)
  - **Knowledge Base:** 8 default rules + custom summaries
- **Workflow:**
  1. User query → Embed with SentenceTransformer
  2. FAISS retrieval → Top-4 related knowledge chunks
  3. Construct prompt with context + platform stats
  4. Call Groq API with system prompt
  5. Return answer + session ID + sources
- **Example Rules in KB:**
  - "Month-to-month contracts: 3x higher churn"
  - "Tenure < 12 months: highest risk group"
  - "Fiber optic: higher churn due to cost"
  - "Monthly charges > $70: significant churn increase"
  - "Annual discount (10-20%): 35% churn reduction"
  - "Proactive outreach: 28% churn reduction"
  - "High-value (> $3000): VIP treatment needed"
  - "Support contacts > 3/month: 2x churn likelihood"

### ML Service Configuration
- **File:** [ml-service/app/config.py](ml-service/app/config.py)
- **Environment Variables:**
  - `GROQ_API_KEY` - Groq LLM API key
  - `MONGO_URI` - MongoDB connection string
- **Port:** 8000
- **Framework:** FastAPI
- **CORS:** Enabled for all origins

### Data Service
- **Location:** [ml-service/app/services/data_service.py](ml-service/app/services/data_service.py)
- **Features:**
  - CSV parsing and normalization
  - Dynamic column mapping (40+ aliases)
  - Category encoding (Contract, InternetService)
  - Missing value handling
  - Model retraining
- **Supported CSV Columns (aliases):**
  - Customer ID: customerid, id
  - Name: customername, name
  - Tenure: tenure, months, tenuremonths
  - Monthly Charges: monthlycharges, monthlybill, monthlyfee
  - Total Charges: totalcharges, totalbill, totalfee
  - Contract: contract, contracttype
  - Internet Service: internetservice, internet, internettype
  - Churn: churn

### Model Schemas
- **Location:** [ml-service/app/models/schemas.py](ml-service/app/models/schemas.py)
- **Request Models:**
  - `CustomerFeatures` - Single customer prediction input
  - `BatchPredictionRequest` - Batch prediction input
  - `ChatMessage` - Chatbot query
- **Response Models:**
  - `PredictionResponse` - Prediction output with SHAP & recommendations
  - `ChatResponse` - Chatbot response with session tracking

---

## 7. SECURITY & CONFIGURATION

### Authentication & Authorization
- **JWT Implementation:** [backend/src/main/java/com/retention/security/](backend/src/main/java/com/retention/security/)
- **Library:** JJWT 0.12.6
- **Token Expiration:** 24 hours (configurable)
- **Secret Key:** Configurable, minimum 32 characters (in `application.properties`)
- **Encryption:** BCryptPasswordEncoder

### Security Configuration
- **File:** [backend/src/main/java/com/retention/config/SecurityConfig.java](backend/src/main/java/com/retention/config/SecurityConfig.java)
- **Features:**
  - CSRF disabled (stateless API)
  - CORS enabled for frontend origin
  - Stateless session management
  - Public routes: `/api/auth/**`
  - Protected routes: `/api/**` (require JWT)
  - Admin routes: `/api/admin/**` (require ADMIN role)
  - JWT filter: Pre-authentication for protected routes

### Backend Configuration
- **File:** [backend/src/main/resources/application.properties](backend/src/main/resources/application.properties)
- **Key Settings:**
  - Server Port: 8080
  - Database: MongoDB (localhost:27017, database: retention_platform)
  - JWT Secret: Configurable (default: placeholder)
  - JWT Expiration: 86400000 ms (24 hours)
  - ML Service URL: http://localhost:8000
  - CORS Allowed Origins: http://localhost:3000
  - Logging Level: DEBUG for com.retention package

### Multi-Tenancy
- **Isolation Strategy:** Database-level (`tenantId` field)
- **Customer Data:** Filtered by `tenantId` in all queries
- **Alert Data:** Scoped to user's tenant
- **Tenant ID Source:** User document ID from authentication

---

## 8. MISSING FEATURES & NEEDS IMPROVEMENT

### 🔴 Critical Gaps

1. **No Persistent Chatbot History**
   - RAG chatbot sessions are not persisted
   - No conversation history retrieval
   - **Impact:** Users can't reference past conversations

2. **No Email Integration**
   - No automated alerts/notifications to customers
   - No email for forgotten passwords
   - **Impact:** Limited user engagement

3. **No Rate Limiting or Throttling**
   - ML service has no request throttling
   - No API usage quotas
   - **Impact:** Vulnerable to abuse

4. **Limited ML Model Monitoring**
   - No model drift detection
   - No performance metrics tracking over time
   - No model versioning strategy
   - **Impact:** Degraded model accuracy undetected

5. **No Data Validation on CSV Upload**
   - Missing required fields not clearly reported
   - No data quality scoring
   - **Impact:** Garbage-in scenarios

6. **No Advanced Filtering/Analytics**
   - `/api/analytics/advanced` endpoint referenced but not implemented
   - No time-series analysis
   - No cohort analysis
   - **Impact:** Limited business insights

7. **Frontend - Empty Component Directories**
   - `frontend/src/components/alerts/` - Empty
   - `frontend/src/components/chatbot/` - Empty
   - `frontend/src/components/prediction/` - Missing components
   - **Impact:** UI inconsistency, harder maintenance

### 🟡 Medium Priority Issues

1. **No Audit Logging**
   - No tracking of who accessed what customer data
   - No API call logging for compliance
   - **Impact:** GDPR/compliance risks

2. **No Data Export Features**
   - Can't export predictions to CSV
   - Can't generate reports
   - **Impact:** Limited business value

3. **No Model Explainability UI**
   - SHAP data is returned but not visualized on frontend
   - **Impact:** Users can't understand predictions visually

4. **No Recommendation Engine**
   - Predictions include recommendations, but no action/follow-up system
   - No A/B testing of different retention strategies
   - **Impact:** Recommendations are informational only

5. **No Performance Optimization**
   - No caching strategy (Redis)
   - No database indexing optimization
   - No pagination on customer list
   - **Impact:** Slow as data grows

6. **Error Handling Inconsistency**
   - Some endpoints return stack traces
   - Error messages not consistent
   - **Impact:** Poor UX, security issues

### 🟢 Nice-to-Have Improvements

1. **Real-time Updates** - WebSocket support for live alerts
2. **Advanced ML Models** - XGBoost, LightGBM for comparison
3. **Model Retraining Pipeline** - Automated scheduled retraining
4. **Data Quality Dashboard** - Data profiling & quality metrics
5. **Role-based UI** - Different views for Analyst vs Manager
6. **Bulk Operations** - Bulk status updates, bulk recommendations
7. **Scheduled Reports** - Email digest of high-risk customers
8. **Customer Journey** - Timeline of interactions & predictions
9. **Competitor Analysis** - Market benchmarking
10. **Mobile App** - Mobile-friendly customer management

---

## 9. DEPLOYMENT & SETUP

### Quick Start
```bash
# 1. Clone and navigate
cd retention-platform

# 2. Start services (ML + Frontend only)
chmod +x start.sh && ./start.sh

# 3. Start backend separately (requires Maven)
cd backend
mvn spring-boot:run

# 4. Access
# Frontend:  http://localhost:3000
# Backend:   http://localhost:8080
# ML Service: http://localhost:8000
# ML Docs:   http://localhost:8000/docs
```

**Startup Script:** [start.sh](start.sh)

### Prerequisites
- Python 3.10+ with pip
- Node.js 18+ with npm
- Java 21 with Maven 3.8+
- MongoDB 5.0+ running on localhost:27017

### Environment Variables

**ML Service (.env in ml-service/):**
```
GROQ_API_KEY=your_groq_api_key
MONGO_URI=mongodb://localhost:27017/retention_platform
```

**Backend (application.properties):**
```properties
app.jwt.secret=your_32_char_minimum_secret_key_here
app.jwt.expiration=86400000
app.ml.service.url=http://localhost:8000
app.cors.allowed-origins=http://localhost:3000
```

### Build Commands
```bash
# Backend
mvn clean package

# Frontend
npm run build

# ML Service
pip install -r requirements.txt
```

---

## 10. KEY FILES REFERENCE

### Backend Core
| File | Purpose |
|------|---------|
| [backend/pom.xml](backend/pom.xml) | Maven dependencies & build config |
| [backend/src/main/java/com/retention/RetentionApplication.java](backend/src/main/java/com/retention/RetentionApplication.java) | Spring Boot entry point |
| [backend/src/main/resources/application.properties](backend/src/main/resources/application.properties) | Configuration |
| [backend/src/main/java/com/retention/config/](backend/src/main/java/com/retention/config/) | Spring configuration |
| [backend/src/main/java/com/retention/security/](backend/src/main/java/com/retention/security/) | JWT & security filters |

### Controllers & Services
| File | Purpose |
|------|---------|
| [backend/src/main/java/com/retention/controller/AuthController.java](backend/src/main/java/com/retention/controller/AuthController.java) | Auth endpoints |
| [backend/src/main/java/com/retention/controller/CustomerController.java](backend/src/main/java/com/retention/controller/CustomerController.java) | Customer endpoints |
| [backend/src/main/java/com/retention/controller/ChatbotController.java](backend/src/main/java/com/retention/controller/ChatbotController.java) | Chatbot endpoints |
| [backend/src/main/java/com/retention/controller/MlProxyController.java](backend/src/main/java/com/retention/controller/MlProxyController.java) | ML proxy endpoints |
| [backend/src/main/java/com/retention/service/CustomerService.java](backend/src/main/java/com/retention/service/CustomerService.java) | Customer logic |
| [backend/src/main/java/com/retention/service/AuthService.java](backend/src/main/java/com/retention/service/AuthService.java) | Auth logic |
| [backend/src/main/java/com/retention/service/AlertService.java](backend/src/main/java/com/retention/service/AlertService.java) | Alert logic |
| [backend/src/main/java/com/retention/service/ChatbotService.java](backend/src/main/java/com/retention/service/ChatbotService.java) | Chatbot logic |

### Models & Data Access
| File | Purpose |
|------|---------|
| [backend/src/main/java/com/retention/model/Customer.java](backend/src/main/java/com/retention/model/Customer.java) | Customer entity |
| [backend/src/main/java/com/retention/model/User.java](backend/src/main/java/com/retention/model/User.java) | User entity |
| [backend/src/main/java/com/retention/model/Alert.java](backend/src/main/java/com/retention/model/Alert.java) | Alert entity |
| [backend/src/main/java/com/retention/repository/](backend/src/main/java/com/retention/repository/) | Spring Data repositories |
| [backend/src/main/java/com/retention/dto/](backend/src/main/java/com/retention/dto/) | DTOs for API contracts |

### ML Service Core
| File | Purpose |
|------|---------|
| [ml-service/app/main.py](ml-service/app/main.py) | FastAPI app setup |
| [ml-service/app/config.py](ml-service/app/config.py) | Configuration & env vars |
| [ml-service/app/models/schemas.py](ml-service/app/models/schemas.py) | Pydantic models |
| [ml-service/app/services/ml_service.py](ml-service/app/services/ml_service.py) | ML model loading & prediction |
| [ml-service/app/services/rag_service.py](ml-service/app/services/rag_service.py) | RAG chatbot logic |
| [ml-service/app/services/data_service.py](ml-service/app/services/data_service.py) | CSV processing & retraining |
| [ml-service/app/routers/prediction.py](ml-service/app/routers/prediction.py) | Prediction endpoints |
| [ml-service/app/routers/chatbot.py](ml-service/app/routers/chatbot.py) | Chatbot endpoints |
| [ml-service/app/routers/upload.py](ml-service/app/routers/upload.py) | CSV upload endpoint |
| [ml-service/data/telco.csv](ml-service/data/telco.csv) | Training dataset |
| [ml-service/app/services/churn_model.joblib](ml-service/app/services/churn_model.joblib) | Trained model |
| [ml-service/app/services/shap_explainer.joblib](ml-service/app/services/shap_explainer.joblib) | SHAP explainer |

### Frontend Core
| File | Purpose |
|------|---------|
| [frontend/package.json](frontend/package.json) | Dependencies & scripts |
| [frontend/src/App.jsx](frontend/src/App.jsx) | React router setup |
| [frontend/src/main.jsx](frontend/src/main.jsx) | React entry point |
| [frontend/src/index.css](frontend/src/index.css) | Tailwind globals |
| [frontend/src/services/api.js](frontend/src/services/api.js) | Axios API client |
| [frontend/src/store/index.js](frontend/src/store/index.js) | Zustand state management |
| [frontend/src/utils/helpers.js](frontend/src/utils/helpers.js) | Utility functions |
| [frontend/src/components/layout/AppLayout.jsx](frontend/src/components/layout/AppLayout.jsx) | Main layout |
| [frontend/src/components/ui/](frontend/src/components/ui/) | Reusable UI components |

---

## 11. DATA FLOW DIAGRAM

```
USER INTERACTION FLOW:

1. AUTHENTICATION
   Browser → POST /api/auth/login → Backend (JWT generation) → Response {token}
   
2. CREATE CUSTOMER
   Browser → POST /api/customers (with JWT) → Backend → ML Service → MongoDB
   │
   ├─ Backend receives customer data
   ├─ Calls ML Service /predict/single
   ├─ ML Service predicts churn + SHAP explanation
   ├─ Backend stores in MongoDB
   ├─ Backend creates Alert if risk > threshold
   └─ Frontend displays result

3. PREDICT BATCH (CSV)
   Browser → POST /api/upload/csv → ML Service → Process CSV → Predict all
   │
   ├─ ML Service normalizes columns
   ├─ Encodes categories
   ├─ Batch predicts all rows
   └─ Returns predictions with risk levels

4. CHATBOT QUERY
   Browser → POST /api/chatbot/message (JWT) → Backend → ML Service RAG
   │
   ├─ Query embedded with SentenceTransformer
   ├─ FAISS retrieval of 4 similar chunks
   ├─ LLM (Groq) generates answer
   └─ Response with session tracking

5. DASHBOARD
   Browser → GET /api/dashboard/stats → Backend → MongoDB → Aggregations
   │
   ├─ Count total/active customers
   ├─ Count high-risk (churnProbability > 0.5)
   ├─ Calculate monthly churn rate
   └─ Sum revenue at risk
```

---

## 12. SUMMARY TABLE

| Aspect | Status | Details |
|--------|--------|---------|
| **Core ML Model** | ✅ Implemented | Gradient Boosting, SHAP explainability |
| **RAG Chatbot** | ✅ Implemented | FAISS + Groq LLM, session-based |
| **Authentication** | ✅ Implemented | JWT, multi-tenant support |
| **Customer CRUD** | ✅ Implemented | Full CRUD with soft delete |
| **CSV Upload** | ✅ Implemented | Dynamic column mapping, batch prediction |
| **Alert System** | ✅ Implemented | Auto-alert on high risk |
| **Dashboard** | ✅ Implemented | KPIs, trends, risk distribution |
| **Prediction History** | ✅ Implemented | Stored in customer.predictionHistory |
| **Email Notifications** | ❌ Missing | Critical for user engagement |
| **Chatbot History** | ❌ Missing | Sessions not persisted |
| **Model Monitoring** | ❌ Missing | No drift detection |
| **Advanced Analytics** | ❌ Incomplete | API endpoint exists but empty |
| **Data Validation** | 🟡 Weak | Basic CSV validation only |
| **Audit Logging** | ❌ Missing | No compliance logging |
| **Rate Limiting** | ❌ Missing | No API throttling |
| **Caching** | ❌ Missing | No Redis/cache layer |
| **SHAP Visualization** | ❌ Missing | Data returned but not visualized |
| **Recommendation Tracking** | ❌ Missing | Recommendations not actionable |

---

**Generated:** April 16, 2026  
**Analysis Scope:** Full codebase (backend, frontend, ML service)  
**Total Files Analyzed:** 50+  
**Status:** Production-grade with identified improvement areas
