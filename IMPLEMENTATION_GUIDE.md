# Churn Prediction & Retention System - Implementation Guide

## Phase 1: Completed Features ✅

### 1. **Email/SMS Notification Service**
- **File**: `NotificationService.java`
- **Models**: `Notification.java`
- **Repository**: `NotificationRepository.java`
- **Controller**: `NotificationController.java`

#### Features:
- Send promotional offers to high-risk customers
- Follow-up notifications after delay
- Escalation notifications for manual contact
- In-app notifications
- Track notification status (PENDING, SENT, OPENED, FAILED)
- Retry mechanism for failed notifications
- Support for email, SMS, and in-app channels

#### API Endpoints:
```
GET    /api/notifications                           # Get all notifications
GET    /api/notifications/customer/{customerId}     # Get customer's notifications
GET    /api/notifications/pending                   # Get pending notifications to send
PUT    /api/notifications/{notificationId}/opened   # Mark as opened
GET    /api/notifications/stats                     # Get notification statistics
POST   /api/notifications/send-offer                # Send offer notification
```

#### Usage Example:
```json
POST /api/notifications/send-offer
{
  "customerId": "CUST_001",
  "discountType": "PERCENTAGE",
  "discountValue": 20
}
```

---

### 2. **Chatbot Conversation History Persistence**
- **File**: `ChatbotConversation.java`
- **Repository**: `ChatbotConversationRepository.java`

#### Features:
- Store conversation history with timestamps
- Support for different contexts (DASHBOARD, CUSTOMER, ALERT)
- Retrieve past conversations
- Track conversation metadata
- Link conversations to specific customers or alerts

#### Database Structure:
```
ChatbotConversation
├── id: String (MongoDB ID)
├── tenantId: String
├── sessionId: String (unique per session)
├── conversationTitle: String
├── messages: List<Message>
│   ├── role: "USER" or "ASSISTANT"
│   ├── content: String
│   ├── timestamp: LocalDateTime
│   └── metadata: Map
├── context: String (DASHBOARD, CUSTOMER, ALERT)
├── contextId: String (customerId, alertId)
├── isActive: boolean
├── createdAt: LocalDateTime
└── updatedAt: LocalDateTime
```

---

### 3. **Multi-Step Retention Action Workflow**
- **Files**: `RetentionActionService.java`, `RetentionAction.java`
- **Repository**: `RetentionActionRepository.java`
- **Controller**: `RetentionActionController.java`

#### The 4-Step Retention Workflow:

**Step 1: Offer** (Automated)
- Triggered when churn risk > 60%
- Calculate dynamic discount based on risk level
- Send promotional offer notification

**Step 2: Follow-up Message** (After 3 days)
- Send reminder about the offer
- Increase urgency
- Track customer engagement

**Step 3: Escalation** (After 7 days)
- Escalate to manual support team
- Mark for direct contact
- Send priority support notification

**Step 4: Mark as Lost** (After 14 days)
- Record unsuccessful retention attempt
- Log failure reason
- Update customer status

#### Risk Score to Discount Mapping:
- **80-100%**: 25% discount (Critical risk)
- **60-79%**: 20% discount (High risk)
- **40-59%**: 15% discount (Medium risk)
- **0-39%**: 10% discount (Low risk)

#### API Endpoints:
```
POST   /api/retention-actions/step1-offer              # Execute Step 1
POST   /api/retention-actions/step2-followup           # Execute Step 2
POST   /api/retention-actions/step3-escalation         # Execute Step 3
POST   /api/retention-actions/step4-mark-lost          # Execute Step 4
PUT    /api/retention-actions/{actionId}/response      # Record customer response
GET    /api/retention-actions/customer/{customerId}    # Get customer's actions
GET    /api/retention-actions/pending                  # Get pending actions
GET    /api/retention-actions/step/{step}              # Get actions by step
GET    /api/retention-actions/metrics                  # Get retention metrics
```

#### Usage Example:
```json
POST /api/retention-actions/step1-offer
{
  "customerId": "CUST_001",
  "churnRiskScore": 0.75
}

PUT /api/retention-actions/{actionId}/response
{
  "responseText": "Customer accepted the offer",
  "successful": true
}
```

---

### 4. **Data Export Functionality**
- **File**: `ExportService.java`
- **Controller**: `ExportController.java`

#### Export Formats:
- **CSV Format**: Wide compatibility, easy to use in Excel
- **JSON Format**: For integration with external systems

#### Export Types:

1. **High-Risk Customers CSV**
   - Customer ID, Name, Email, Phone
   - Churn Probability, Risk Score
   - Status, Created Date, Last Updated

2. **Churn Report CSV**
   - Summary statistics
   - Churn rate, average churn probability
   - Detailed customer data

3. **Retention Actions CSV**
   - Action history with outcomes
   - Step-by-step tracking
   - Effectiveness metrics

4. **Customer Prediction History CSV**
   - Historical predictions
   - Churn probability trends
   - Model version tracking

#### API Endpoints:
```
GET /api/export/high-risk-customers/csv                      # CSV export
GET /api/export/high-risk-customers/json                     # JSON export
GET /api/export/churn-report/csv                             # Churn report CSV
GET /api/export/retention-actions/csv                        # Retention actions CSV
GET /api/export/customer/{customerId}/prediction-history/csv # Customer history
```

---

### 5. **What-If Simulation Engine**
- **File**: `WhatIfSimulationService.java`
- **Controller**: `SimulationController.java`

#### Simulation Scenarios:

1. **Discount Impact Simulation**
   - Input: Current churn probability, discount %, customer segment
   - Output: Predicted new churn probability, ROI
   
   ```json
   POST /api/simulation/discount-impact
   {
     "currentChurnProbability": 0.75,
     "discountPercentage": 20,
     "customerSegment": "STANDARD"
   }
   ```

2. **Price Increase Impact**
   - Predict churn increase from price changes
   - Segment-specific sensitivity analysis

3. **Feature Addition Impact**
   - Estimate churn reduction from new features
   - ROI calculation

4. **Campaign Effectiveness**
   - Simulate retention campaign outcomes
   - Cost-benefit analysis
   - Effectiveness rates by campaign type:
     - DISCOUNT_OFFER: 35%
     - PERSONALIZED_MESSAGE: 25%
     - PREMIUM_FEATURES: 45%
     - CUSTOMER_SERVICE: 30%
     - COMBINED: 55%

5. **Complex Multi-Factor Scenario**
   - Combine multiple factors
   - Net impact analysis
   - Confidence scoring

#### Customer Segments:
- **PREMIUM**: Less price sensitive (0.6x), discount impact reduced
- **STANDARD**: Normal sensitivity (1.0x)
- **BUDGET**: More price sensitive (1.3x), discount impact increased

#### API Endpoints:
```
POST /api/simulation/discount-impact           # Discount simulation
POST /api/simulation/price-increase-impact     # Price impact analysis
POST /api/simulation/feature-addition-impact   # Feature ROI
POST /api/simulation/campaign-effectiveness    # Campaign analysis
POST /api/simulation/complex-scenario          # Multi-factor scenario
```

---

### 6. **Automatic Domain Detection**
- **File**: `DomainDetectionService.java`
- **Controller**: `DomainDetectionController.java`

#### Supported Domains:
1. **TELECOM**
   - Key indicators: tenure, contract, internet_service, monthly_charges
   - Typical metrics: 23.5% churn rate, $2,500 ARV
   
2. **BANKING**
   - Key indicators: account_age, balance, credit_score, num_products
   - Typical metrics: 15.2% churn rate, $45K avg balance
   
3. **ECOMMERCE**
   - Key indicators: purchase_frequency, order_value, days_since_purchase
   - Typical metrics: 35% churn rate, $1,200 CLV
   
4. **SAAS**
   - Key indicators: subscription_length, feature_usage, api_calls, login_frequency
   - Typical metrics: 5.2% churn rate, $1,500/month ACV
   
5. **INSURANCE**
   - Key indicators: policy_tenure, premium, claim_frequency, coverage_type
   - Typical metrics: 10.5% churn rate, 89.5% renewal rate

#### Features:
- Automatic detection based on column names
- Domain-specific metrics
- UI configuration per domain
- Missing column suggestions
- Domain-specific visualizations
- Tailored recommendations

#### API Endpoints:
```
POST   /api/domain-detection/detect                    # Detect domain
GET    /api/domain-detection/metrics/{domain}          # Domain metrics
GET    /api/domain-detection/ui-config/{domain}        # UI config
POST   /api/domain-detection/suggest-missing-columns   # Suggest columns
GET    /api/domain-detection/supported-domains         # All domains
```

#### Usage Example:
```json
POST /api/domain-detection/detect
{
  "columnNames": ["tenure", "monthly_charges", "contract", "churn"]
}

Response:
{
  "detectedDomain": "TELECOM",
  "metrics": {
    "churnRate": "23.5%",
    "avgTenure": "32 months",
    "arvPerCustomer": "$2,500"
  }
}
```

---

## Database Models

All new models follow the Spring Data MongoDB pattern with:
- Unique MongoDB `@Id`
- `@Indexed` fields for common queries
- `@Document` annotation for collection mapping
- Builder pattern for easy object creation
- Timestamp fields for audit trail

---

## Configuration Required

Add to `application.properties`:

```properties
# Notification Settings
app.notification.email.enabled=true
app.notification.sms.enabled=false
app.notification.email.from=noreply@yourdomain.com

# Twilio Config (when SMS enabled)
app.sms.provider.twilio.account-sid=${TWILIO_ACCOUNT_SID}
app.sms.provider.twilio.auth-token=${TWILIO_AUTH_TOKEN}
app.sms.provider.twilio.phone-number=${TWILIO_PHONE}

# Email Config (when email enabled)
spring.mail.host=smtp.gmail.com
spring.mail.port=587
spring.mail.username=${EMAIL_USERNAME}
spring.mail.password=${EMAIL_PASSWORD}
```

---

## Phase 2: Coming Soon (In Development)

- [ ] Model Drift Detection
- [ ] Real-time Dashboard Updates via WebSocket
- [ ] Audit Logging for all actions
- [ ] Rate Limiting & API Throttling
- [ ] Advanced CSV Validation
- [ ] Pagination for large datasets
- [ ] Historical Data Comparison
- [ ] Industry Benchmark Comparison

---

## Testing

### Manual Testing Checklist:

1. **Notifications**
   - [ ] Send offer notification
   - [ ] Verify email/SMS sending
   - [ ] Mark notification as opened
   - [ ] Check notification stats

2. **Retention Actions**
   - [ ] Execute all 4 steps
   - [ ] Record customer responses
   - [ ] View retention metrics
   - [ ] Check step progression

3. **Exports**
   - [ ] Download high-risk customers CSV
   - [ ] Download churn report
   - [ ] Export to JSON
   - [ ] Verify data completeness

4. **Simulations**
   - [ ] Discount impact simulation
   - [ ] Price increase analysis
   - [ ] Feature addition ROI
   - [ ] Campaign effectiveness

5. **Domain Detection**
   - [ ] Detect various domains
   - [ ] View domain-specific config
   - [ ] Get missing column suggestions

---

## Architecture Notes

- All services use Spring `@Service` annotation
- Controllers follow REST conventions
- Async processing via `@Async` for email/SMS
- Multi-tenancy via `tenantId` field in all models
- JWT-based authentication integrated
- MongoDB for flexible document storage

---

## Next Steps

1. Implement email/SMS integration (JavaMailSender, Twilio)
2. Add model drift detection
3. Create frontend components for new features
4. Implement WebSocket for real-time updates
5. Add comprehensive integration tests
6. Deploy and monitor

---

**Last Updated**: April 16, 2026
**Status**: Phase 1 Complete - Ready for Testing
