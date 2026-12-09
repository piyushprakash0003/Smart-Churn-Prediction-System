# Global CSV-Driven Intelligent Churn Prediction & Retention System
## Phase 1 & 2 Implementation Guide

---

## 🌍 Phase 1: LOCALIZATION & SIGNUP SYSTEM ✅ COMPLETE

### Features Implemented

#### 1. Advanced Signup UI with Localization
- **Country Selection**: Dropdown with 10 countries + flags
- **Dynamic Region/State**: Populated based on selected country
- **Mobile Number Input**: With auto country code via `react-phone-number-input`
- **Language Selection**: 8 languages (English, Hindi, Spanish, French, German, Chinese, Japanese, Arabic)
- **Auto-Detect Location**: Optional checkbox to auto-detect user location

#### 2. Backend Localization Service
Created `LocalizationService.java` with:
- **Country Data**: 10 countries with regional divisions
- **Currency Mapping**: Auto-assign currency based on country
- **Date Format Mapping**: US → MM/dd/yyyy, UK → dd/MM/yyyy, etc.
- **IP-Based Location Detection**: For auto-detecting user region

#### 3. User Model Enhancement
Extended `User.java` with localization fields:
```java
private String country;
private String region;
private String preferredLanguage = "en";
private String timezone;
private String currency = "USD";
private String dateFormat = "MM/dd/yyyy";
private String mobileNumber;
private boolean autoDetectLocation = true;
```

#### 4. REST APIs for Localization
```
GET    /api/localization/countries      - List all countries
GET    /api/localization/regions/{code} - Get regions by country code
GET    /api/localization/languages      - List supported languages
POST   /api/localization/detect-location - Detect user location
```

#### 5. Frontend State Management
Added Zustand store with localization data, persisted to localStorage for offline access.

---

## 📂 Phase 2: DYNAMIC CSV-DRIVEN SYSTEM ✅ IN PROGRESS

### Features Implemented

#### 1. Dynamic CSV Upload & Processing
**Endpoint**: `POST /api/datasets/upload`
- Accepts CSV file with ANY column structure (no fixed schema)
- Automatically detects column types:
  - **NUMERIC**: Integer/decimal values
  - **CATEGORICAL**: Text/enum values
  - **DATE**: Date/timestamp values
  - **TEXT**: Free-form text

#### 2. Smart Data Detection
Created `SmartDataDetectionService.java` with intelligent detection:

**Churn Column Detection**:
```
Patterns: churn, attrition, status, active, inactive, churned, retention, lost
Result: Auto-identifies the target column for prediction
```

**Key Feature Identification**:
```
Patterns: usage, tenure, contract, monthly, total, payment, service, complaint
Result: Lists important features for model training
```

**Domain Detection**:
```
TELECOM:   Looks for tenure, contract, internet, service, charges
BANKING:   Looks for balance, credit, account, transaction, deposit
ECOMMERCE: Looks for order, purchase, items, revenue, category
SAAS:      Looks for subscription, usage, seats, api, feature
INSURANCE: Looks for policy, premium, claims, coverage
```

**Missing Column Suggestions**:
```
Example: "Add last_login for engagement analysis"
Example: "Add complaint_count for satisfaction tracking"
```

#### 3. Dataset Model
Created `Dataset.java` with comprehensive metadata:
```java
@Document(collection = "datasets")
public class Dataset {
    String id;
    String userId;
    String fileName;
    Integer totalRecords;
    List<ColumnMetadata> columns;
    String churnColumn;
    List<String> featureColumns;
    List<String> suggestedMissingColumns;
    String domain;
    Map<String, Object> statistics;
    String status; // UPLOADED, ANALYZING, READY, TRAINING, ERROR
}
```

#### 4. REST APIs for Dataset Management
```
POST   /api/datasets/upload       - Upload and analyze CSV
GET    /api/datasets/my-datasets  - List user's datasets
GET    /api/datasets/{datasetId}  - Get dataset details
DELETE /api/datasets/{datasetId}  - Delete dataset
```

#### 5. ML Service Dynamic Training
Created `dynamic_training.py` router with:

**Dynamic Model Training**:
```
POST /ml/train-dynamic
- Accept CSV data
- Auto-detect churn column
- Train RandomForest model
- Calculate feature importance
- Store model in memory + disk
```

**Prediction Endpoint**:
```
POST /ml/predict-churn
- Use trained model
- Return: churn prediction, probability, risk score (0-100)
- Risk levels: HIGH (>70), MEDIUM (40-70), LOW (<40)
```

**Model Performance Metrics**:
```
GET /ml/model-performance/{dataset_id}
- Accuracy
- Feature importance
- Total records trained
```

**Auto-Retrain Logic**:
```
POST /ml/retrain-if-needed
- Evaluate model on new data
- Retrain if accuracy drops >10%
```

---

## 🛠️ API Reference

### Backend (Spring Boot) - Port 8080

#### Authentication
```
POST /api/auth/register
Body: {
  "email": "user@example.com",
  "password": "password123",
  "fullName": "John Doe",
  "company": "Acme Corp",
  "country": "US",
  "region": "California",
  "preferredLanguage": "en",
  "mobileNumber": "+1-555-0123"
}

POST /api/auth/login
Body: {
  "email": "user@example.com",
  "password": "password123"
}
Response: {
  "token": "jwt_token",
  "user": {...},
  "localization": {...}
}
```

#### Localization
```
GET /api/localization/countries
Response: [
  {"code":"US","name":"United States","flag":"🇺🇸"},
  {"code":"IN","name":"India","flag":"🇮🇳"},
  ...
]

GET /api/localization/regions/US
Response: ["Alabama","Alaska",...,"Wyoming"]

GET /api/localization/languages
Response: {"en":"English","hi":"Hindi",...}

POST /api/localization/detect-location
Response: {
  "country":"US",
  "region":"California",
  "timezone":"America/Los_Angeles",
  "currency":"USD",
  "dateFormat":"MM/dd/yyyy"
}
```

#### Datasets
```
POST /api/datasets/upload
Headers: Authorization: Bearer {token}
Body: FormData with file

GET /api/datasets/my-datasets
Headers: Authorization: Bearer {token}
Response: [{"id":"...", "fileName":"data.csv", ...}, ...]

GET /api/datasets/{datasetId}
Headers: Authorization: Bearer {token}
Response: {
  "id":"...",
  "fileName":"telco_churn.csv",
  "totalRecords":7043,
  "columns": [
    {"name":"tenure","type":"NUMERIC","uniqueValues":72,...},
    {"name":"churn","type":"CATEGORICAL","uniqueValues":2,...}
  ],
  "churnColumn":"churn",
  "featureColumns":["tenure","monthlyCharges","totalCharges",...],
  "suggestedMissingColumns":["last_login","complaint_count",...],
  "domain":"TELECOM",
  "status":"READY"
}

DELETE /api/datasets/{datasetId}
```

### ML Service (FastAPI) - Port 8000

#### Dynamic Training
```
POST /ml/train-dynamic
Params:
  - dataset_id: "123"
  - file: CSV file
  - churn_column: "churn" (optional, auto-detected)
  - feature_columns: ["tenure","charges",...] (optional)
Response: {
  "message":"Model training started",
  "dataset_id":"123",
  "status":"training"
}

GET /ml/model-performance/123
Response: {
  "dataset_id":"123",
  "accuracy":0.89,
  "feature_importance":{
    "tenure":0.35,
    "monthlyCharges":0.28,
    "contract":0.22,
    ...
  },
  "total_records":7043,
  "feature_count":15
}

POST /ml/predict-churn
Body: {
  "dataset_id":"123",
  "data":{
    "tenure":24,
    "monthlyCharges":65.5,
    "totalCharges":1570.4,
    ...
  }
}
Response: {
  "dataset_id":"123",
  "prediction":1,
  "probability":0.78,
  "risk_score":78,
  "risk_level":"HIGH"
}

GET /ml/feature-importance/123
Response: {
  "dataset_id":"123",
  "feature_importance":{
    "tenure":0.35,
    "monthlyCharges":0.28,
    ...
  },
  "top_5_features":{
    "tenure":0.35,
    "monthlyCharges":0.28,
    "contract":0.22,
    ...
  }
}

POST /ml/retrain-if-needed/123
Params: file (CSV with new data)
Response: {
  "message":"Model performance dropped, retraining started",
  "old_accuracy":0.89,
  "new_accuracy":0.84,
  "status":"retraining"
}
```

---

## 📊 Database Collections (MongoDB)

### users
```json
{
  "_id": "...",
  "email": "user@example.com",
  "fullName": "John Doe",
  "company": "Acme Corp",
  "country": "US",
  "region": "California",
  "preferredLanguage": "en",
  "timezone": "America/Los_Angeles",
  "currency": "USD",
  "dateFormat": "MM/dd/yyyy",
  "mobileNumber": "+1-555-0123",
  "createdAt": "2026-04-21T02:00:00"
}
```

### datasets
```json
{
  "_id": "...",
  "userId": "...",
  "fileName": "telco_churn.csv",
  "fileSize": 524288,
  "totalRecords": 7043,
  "columns": [
    {
      "name": "tenure",
      "type": "NUMERIC",
      "uniqueValues": 72,
      "nullPercentage": 0.0,
      "minValue": 0,
      "maxValue": 72
    }
  ],
  "churnColumn": "churn",
  "featureColumns": ["tenure", "monthlyCharges", ...],
  "suggestedMissingColumns": ["..."],
  "domain": "TELECOM",
  "statistics": {...},
  "status": "READY",
  "createdAt": "2026-04-21T02:05:00"
}
```

---

## 🚀 Services & Ports

| Service | Port | URL |
|---------|------|-----|
| Frontend | 3000 | http://localhost:3000 |
| Backend | 8080 | http://localhost:8080 |
| ML Service | 8000 | http://localhost:8000 |
| ML Docs | 8000/docs | http://localhost:8000/docs |
| MongoDB | 27017 | mongodb://localhost:27017 |

---

## 📋 Workflow Example

### Step 1: User Registration with Localization
```
1. User visits /register
2. Selects "India", region "Maharashtra", language "Hindi"
3. Enters phone number with +91 auto-filled
4. Creates account
5. System stores: country=IN, region=Maharashtra, language=hi
6. UI automatically uses: currency=INR, dateFormat=dd/MM/yyyy
```

### Step 2: Upload and Analyze CSV
```
1. User uploads "telco_churn.csv" to /api/datasets/upload
2. Backend analyzes structure:
   - Detects columns: tenure, contract, monthlyCharges, churn, etc.
   - Identifies churn column as "churn"
   - Auto-detects domain as "TELECOM"
   - Lists key features: tenure, contract, monthlyCharges
   - Suggests: Add last_login, Add complaint_count
3. Response shows: 7043 records, 15 features, ready for training
```

### Step 3: Train Dynamic Model
```
1. Frontend requests: POST /ml/train-dynamic
2. ML service trains RandomForest on dataset
3. Calculates feature importance:
   - tenure: 35%
   - monthlyCharges: 28%
   - contract: 22%
4. Achieves accuracy: 89%
5. Model ready for predictions
```

### Step 4: Make Predictions
```
1. For new customer: POST /ml/predict-churn
   {
     "tenure": 24,
     "monthlyCharges": 65.5,
     "contract": "Month-to-month",
     ...
   }
2. Response:
   {
     "risk_score": 78,
     "risk_level": "HIGH",
     "probability": 0.78
   }
3. Frontend shows "High Risk" badge
```

---

## 🔒 Security

- **JWT Authentication**: All endpoints (except /auth and /localization) require JWT token
- **Multi-Tenancy**: Each user sees only their own datasets
- **CORS**: Configured to allow frontend requests
- **Password**: BCrypt encrypted

---

## 📈 What's Next (Phase 3)

- Advanced Analytics Dashboard with multiple chart types
- Old vs. New Dataset Comparison
- Insights & Root Cause Analysis Engine
- Forecasting (Prophet/ARIMA)
- Custom Column Formulas
- Retention Workflow Automation
- Feedback Collection System
- Customer Lifetime Value (CLV) Calculations

---

## 🛠️ Tech Stack

**Frontend**:
- React 18 + Vite
- Zustand (state management)
- Tailwind CSS + Framer Motion
- Recharts (data visualization)
- react-phone-number-input

**Backend**:
- Spring Boot 3.3.4
- Spring Data MongoDB
- Spring Security + JWT
- Java 21

**ML Service**:
- FastAPI
- Scikit-learn (RandomForest)
- Pandas
- SHAP (explainability)
- Groq (AI insights)

**Database**:
- MongoDB (local)

---

## 📝 Notes

- All times stored in ISO 8601 format
- Localization data persists in localStorage
- CSV processing is robust with quote handling
- ML models stored in `/models` directory
- Feature importance sorted by contribution

---

**Last Updated**: April 21, 2026
**Status**: Phase 2 Complete, Phase 3 Planning
