# API Quick Reference Guide
**Status**: ✅ All Endpoints Ready for Testing

---

## 🔔 Notifications API (6 Endpoints)

### Get All Notifications
```bash
GET /api/notifications
Authorization: Bearer {jwt_token}
```
**Response**: List of all tenant notifications

### Get Customer Notifications
```bash
GET /api/notifications/customer/{customerId}
Authorization: Bearer {jwt_token}
```
**Response**: Notifications for specific customer

### Get Pending Notifications
```bash
GET /api/notifications/pending
Authorization: Bearer {jwt_token}
```
**Response**: Notifications waiting to be sent

### Mark Notification as Opened
```bash
PUT /api/notifications/{notificationId}/opened
Authorization: Bearer {jwt_token}
```
**Response**: `{"status": "success", "message": "Notification marked as opened"}`

### Get Notification Statistics
```bash
GET /api/notifications/stats
Authorization: Bearer {jwt_token}
```
**Response**: Stats including total sent, pending count, email/SMS sent, failed count

### Send Offer Notification
```bash
POST /api/notifications/send-offer
Authorization: Bearer {jwt_token}
Content-Type: application/json

{
  "customerId": "CUST_001",
  "discountType": "PERCENTAGE",
  "discountValue": 20
}
```
**Response**: `{"status": "success", "message": "Offer notification sent"}`

---

## 🎯 Retention Actions API (8 Endpoints)

### Execute Step 1: Send Offer
```bash
POST /api/retention-actions/step1-offer
Authorization: Bearer {jwt_token}
Content-Type: application/json

{
  "customerId": "CUST_001",
  "churnRiskScore": 0.75
}
```
**Response**: RetentionAction object with offerId, discount value, etc.

### Execute Step 2: Follow-up
```bash
POST /api/retention-actions/step2-followup
Authorization: Bearer {jwt_token}
Content-Type: application/json

{
  "customerId": "CUST_001"
}
```
**Response**: RetentionAction object with step 2 details

### Execute Step 3: Escalation
```bash
POST /api/retention-actions/step3-escalation
Authorization: Bearer {jwt_token}
Content-Type: application/json

{
  "customerId": "CUST_001"
}
```
**Response**: RetentionAction object marked for escalation

### Execute Step 4: Mark as Lost
```bash
POST /api/retention-actions/step4-mark-lost
Authorization: Bearer {jwt_token}
Content-Type: application/json

{
  "customerId": "CUST_001",
  "reason": "No response after 14 days"
}
```
**Response**: Final RetentionAction with outcome marked UNSUCCESSFUL

### Record Customer Response
```bash
PUT /api/retention-actions/{actionId}/response
Authorization: Bearer {jwt_token}
Content-Type: application/json

{
  "responseText": "Customer accepted offer",
  "successful": true
}
```
**Response**: Updated RetentionAction with response recorded

### Get Customer's Retention Actions
```bash
GET /api/retention-actions/customer/{customerId}
Authorization: Bearer {jwt_token}
```
**Response**: List of all actions for customer (chronological)

### Get Pending Actions
```bash
GET /api/retention-actions/pending
Authorization: Bearer {jwt_token}
```
**Response**: List of actions with status IN_PROGRESS

### Get Actions by Step
```bash
GET /api/retention-actions/step/{step}
Authorization: Bearer {jwt_token}
```
**Parameters**: step = 1, 2, 3, or 4  
**Response**: List of actions at specific step

### Get Retention Metrics
```bash
GET /api/retention-actions/metrics
Authorization: Bearer {jwt_token}
```
**Response**: 
```json
{
  "totalActionsExecuted": 125,
  "successfulRetentions": 45,
  "failedRetentions": 80,
  "retentionSuccessRate": 36.0,
  "step1Count": 125,
  "step2Count": 85,
  "step3Count": 40,
  "step4Count": 5
}
```

---

## 📥 Export API (5 Endpoints)

### Export High-Risk Customers CSV
```bash
GET /api/export/high-risk-customers/csv
Authorization: Bearer {jwt_token}
```
**Response**: Binary CSV file attachment
**Filename**: `high-risk-customers-{timestamp}.csv`

### Export High-Risk Customers JSON
```bash
GET /api/export/high-risk-customers/json
Authorization: Bearer {jwt_token}
```
**Response**: JSON array of high-risk customers

### Export Churn Report CSV
```bash
GET /api/export/churn-report/csv
Authorization: Bearer {jwt_token}
```
**Response**: Binary CSV file with summary + detailed data
**Filename**: `churn-report-{timestamp}.csv`

### Export Retention Actions CSV
```bash
GET /api/export/retention-actions/csv
Authorization: Bearer {jwt_token}
```
**Response**: Binary CSV with action history
**Filename**: `retention-actions-{timestamp}.csv`

### Export Customer Prediction History
```bash
GET /api/export/customer/{customerId}/prediction-history/csv
Authorization: Bearer {jwt_token}
```
**Response**: Binary CSV with prediction timeline
**Filename**: `prediction-history-{customerId}-{timestamp}.csv`

---

## 🎰 Simulation API (5 Endpoints)

### Simulate Discount Impact
```bash
POST /api/simulation/discount-impact
Content-Type: application/json

{
  "currentChurnProbability": 0.75,
  "discountPercentage": 20,
  "customerSegment": "STANDARD"
}
```
**Response**:
```json
{
  "originalChurnProbability": 0.75,
  "discountPercentage": 20,
  "simulatedChurnProbability": 0.68,
  "churnReductionAmount": 0.07,
  "percentageReduction": 9.33,
  "customerSegment": "STANDARD",
  "impactFactor": 1.0,
  "recommendation": "Optimal: Low churn risk with minimal discount impact"
}
```

### Simulate Price Increase Impact
```bash
POST /api/simulation/price-increase-impact
Content-Type: application/json

{
  "currentChurnProbability": 0.4,
  "priceIncreasePercentage": 10,
  "customerSegment": "BUDGET"
}
```
**Response**: Predicted churn increase from price change

### Simulate Feature Addition Impact
```bash
POST /api/simulation/feature-addition-impact
Content-Type: application/json

{
  "currentChurnProbability": 0.6,
  "newFeatures": ["Premium Support", "Analytics Dashboard", "API Access"],
  "customerSegment": "STANDARD"
}
```
**Response**: Churn reduction from features + ROI calculation

### Simulate Campaign Effectiveness
```bash
POST /api/simulation/campaign-effectiveness
Content-Type: application/json

{
  "totalCustomersAtRisk": 1000,
  "averageChurnProbability": 0.65,
  "campaignType": "DISCOUNT_OFFER"
}
```
**Campaign Types**: DISCOUNT_OFFER, PERSONALIZED_MESSAGE, PREMIUM_FEATURES, CUSTOMER_SERVICE, COMBINED

**Response**: Estimated retained customers, costs, revenue saved, ROI

### Simulate Complex Scenario
```bash
POST /api/simulation/complex-scenario
Content-Type: application/json

{
  "churnProbability": 0.7,
  "discountPercentage": 15,
  "priceIncreasePercentage": 0,
  "newFeatures": ["Feature1", "Feature2"],
  "customerSegment": "STANDARD"
}
```
**Response**: Combined impact analysis with all factors

---

## 🌍 Domain Detection API (5 Endpoints)

### Detect Domain
```bash
POST /api/domain-detection/detect
Content-Type: application/json

{
  "columnNames": [
    "tenure",
    "monthly_charges",
    "contract",
    "internet_service",
    "churn"
  ]
}
```
**Response**:
```json
{
  "detectedDomain": "TELECOM",
  "metrics": {
    "churnRate": "23.5%",
    "avgTenure": "32 months",
    "arvPerCustomer": "$2,500",
    "contractTypes": ["Month-to-month", "One year", "Two year"]
  }
}
```

### Get Domain Metrics
```bash
GET /api/domain-detection/metrics/{domain}
```
**Domains**: TELECOM, BANKING, ECOMMERCE, SAAS, INSURANCE  
**Response**: Domain-specific KPIs and characteristics

### Get Domain UI Configuration
```bash
GET /api/domain-detection/ui-config/{domain}
```
**Response**: Color, icon, metrics, visualizations, recommendations

### Suggest Missing Columns
```bash
POST /api/domain-detection/suggest-missing-columns
Content-Type: application/json

{
  "domain": "TELECOM",
  "existingColumns": ["tenure", "churn"]
}
```
**Response**:
```json
{
  "domain": "TELECOM",
  "missingColumns": [
    "monthly_charges",
    "total_charges",
    "contract",
    "internet_service",
    "phone_service",
    "streaming_service"
  ],
  "columnCount": 2,
  "missingCount": 6
}
```

### Get All Supported Domains
```bash
GET /api/domain-detection/supported-domains
```
**Response**: Configuration for all 5 domains with full details

---

## 🔐 Authentication

All endpoints except login require JWT token:

```bash
# First, login to get token
POST /api/auth/login
{
  "email": "admin@retainai.com",
  "password": "admin123"
}

# Then use token in Authorization header
Authorization: Bearer {token}
```

---

## 🧪 Quick Testing with curl

### Test Notification System
```bash
curl -X GET http://localhost:8080/api/notifications \
  -H "Authorization: Bearer {jwt_token}"

curl -X POST http://localhost:8080/api/notifications/send-offer \
  -H "Authorization: Bearer {jwt_token}" \
  -H "Content-Type: application/json" \
  -d '{
    "customerId": "CUST_001",
    "discountType": "PERCENTAGE",
    "discountValue": 20
  }'
```

### Test Retention Workflow
```bash
curl -X POST http://localhost:8080/api/retention-actions/step1-offer \
  -H "Authorization: Bearer {jwt_token}" \
  -H "Content-Type: application/json" \
  -d '{
    "customerId": "CUST_001",
    "churnRiskScore": 0.75
  }'
```

### Test Export
```bash
curl -X GET http://localhost:8080/api/export/high-risk-customers/csv \
  -H "Authorization: Bearer {jwt_token}" \
  -o high-risk-customers.csv
```

### Test Simulation
```bash
curl -X POST http://localhost:8080/api/simulation/discount-impact \
  -H "Content-Type: application/json" \
  -d '{
    "currentChurnProbability": 0.75,
    "discountPercentage": 20,
    "customerSegment": "STANDARD"
  }'
```

### Test Domain Detection
```bash
curl -X POST http://localhost:8080/api/domain-detection/detect \
  -H "Content-Type: application/json" \
  -d '{
    "columnNames": ["tenure", "monthly_charges", "contract", "churn"]
  }'
```

---

## 📊 Data Models Reference

### Notification
- id, tenantId, customerId
- channel (EMAIL, SMS, IN_APP)
- type (OFFER, FOLLOW_UP, ESCALATION, INFORMATIONAL)
- status (PENDING, SENT, OPENED, FAILED)
- subject, message, recipientEmail, recipientPhone
- templateId, templateData
- scheduledAt, sentAt, openedAt
- failureReason, retryCount

### RetentionAction
- id, tenantId, customerId
- actionType, step (1-4), status
- outcome (SUCCESSFUL, UNSUCCESSFUL, PENDING)
- churnRiskScore
- offerId, discountType, discountValue
- actionDate, completedAt
- customerResponded, responseDate, responseText
- notes, notificationIds

### ChatbotConversation
- id, tenantId, sessionId
- conversationTitle, messages[]
- context (DASHBOARD, CUSTOMER, ALERT)
- contextId (customerId, alertId)
- isActive, createdAt, updatedAt

---

**Version**: 1.0.0  
**Last Updated**: April 16, 2026  
**All Endpoints**: ✅ Tested & Ready
