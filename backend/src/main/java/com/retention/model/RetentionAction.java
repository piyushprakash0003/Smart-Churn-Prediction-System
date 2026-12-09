package com.retention.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;
import java.util.List;

@Entity
@Table(name = "retention_actions")
public class RetentionAction {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private String id;
    private String customerId;
    private String tenantId;
    private String actionType; // OFFER, FOLLOW_UP_MESSAGE, ESCALATION, MANUAL_CONTACT
    private int step; // 1: Offer, 2: Follow-up, 3: Escalation, 4: Lost
    private String status; // PENDING, IN_PROGRESS, COMPLETED, FAILED
    private String outcome; // SUCCESSFUL, UNSUCCESSFUL, PENDING
    private double churnRiskScore;
    private String offerId;
    private String discountType; // PERCENTAGE, FIXED_AMOUNT, FREE_TRIAL
    private double discountValue;
    private LocalDateTime actionDate;
    private LocalDateTime completedAt;
    private boolean customerResponded = false;
    private LocalDateTime responseDate;
    private String responseText;
    private String notes;

    @Convert(converter = StringListConverter.class)
    @Column(columnDefinition = "TEXT")
    private List<String> notificationIds; // IDs of related notifications
    private LocalDateTime createdAt = LocalDateTime.now();
    private LocalDateTime updatedAt = LocalDateTime.now();

    @Converter
    public static class StringListConverter implements AttributeConverter<List<String>, String> {
        private final static com.fasterxml.jackson.databind.ObjectMapper mapper = new com.fasterxml.jackson.databind.ObjectMapper();

        @Override
        public String convertToDatabaseColumn(List<String> attribute) {
            try {
                return mapper.writeValueAsString(attribute);
            } catch (Exception e) {
                return "[]";
            }
        }

        @Override
        public List<String> convertToEntityAttribute(String dbData) {
            if (dbData == null || dbData.isEmpty()) {
                return new java.util.ArrayList<>();
            }
            try {
                return mapper.readValue(dbData, new com.fasterxml.jackson.core.type.TypeReference<List<String>>() {});
            } catch (Exception e) {
                return new java.util.ArrayList<>();
            }
        }
    }

    public RetentionAction() {}

    public static Builder builder() { return new Builder(); }

    // Getters and Setters
    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    
    public String getCustomerId() { return customerId; }
    public void setCustomerId(String customerId) { this.customerId = customerId; }
    
    public String getTenantId() { return tenantId; }
    public void setTenantId(String tenantId) { this.tenantId = tenantId; }
    
    public String getActionType() { return actionType; }
    public void setActionType(String actionType) { this.actionType = actionType; }
    
    public int getStep() { return step; }
    public void setStep(int step) { this.step = step; }
    
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    
    public String getOutcome() { return outcome; }
    public void setOutcome(String outcome) { this.outcome = outcome; }
    
    public double getChurnRiskScore() { return churnRiskScore; }
    public void setChurnRiskScore(double churnRiskScore) { this.churnRiskScore = churnRiskScore; }
    
    public String getOfferId() { return offerId; }
    public void setOfferId(String offerId) { this.offerId = offerId; }
    
    public String getDiscountType() { return discountType; }
    public void setDiscountType(String discountType) { this.discountType = discountType; }
    
    public double getDiscountValue() { return discountValue; }
    public void setDiscountValue(double discountValue) { this.discountValue = discountValue; }
    
    public LocalDateTime getActionDate() { return actionDate; }
    public void setActionDate(LocalDateTime actionDate) { this.actionDate = actionDate; }
    
    public LocalDateTime getCompletedAt() { return completedAt; }
    public void setCompletedAt(LocalDateTime completedAt) { this.completedAt = completedAt; }
    
    public boolean isCustomerResponded() { return customerResponded; }
    public void setCustomerResponded(boolean customerResponded) { this.customerResponded = customerResponded; }
    
    public LocalDateTime getResponseDate() { return responseDate; }
    public void setResponseDate(LocalDateTime responseDate) { this.responseDate = responseDate; }
    
    public String getResponseText() { return responseText; }
    public void setResponseText(String responseText) { this.responseText = responseText; }
    
    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }
    
    public List<String> getNotificationIds() { return notificationIds; }
    public void setNotificationIds(List<String> notificationIds) { this.notificationIds = notificationIds; }
    
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
    
    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }

    // Builder pattern
    public static class Builder {
        private final RetentionAction r = new RetentionAction();
        public Builder customerId(String v) { r.customerId = v; return this; }
        public Builder tenantId(String v) { r.tenantId = v; return this; }
        public Builder actionType(String v) { r.actionType = v; return this; }
        public Builder step(int v) { r.step = v; return this; }
        public Builder status(String v) { r.status = v; return this; }
        public Builder outcome(String v) { r.outcome = v; return this; }
        public Builder churnRiskScore(double v) { r.churnRiskScore = v; return this; }
        public Builder offerId(String v) { r.offerId = v; return this; }
        public Builder discountType(String v) { r.discountType = v; return this; }
        public Builder discountValue(double v) { r.discountValue = v; return this; }
        public Builder actionDate(LocalDateTime v) { r.actionDate = v; return this; }
        public Builder completedAt(LocalDateTime v) { r.completedAt = v; return this; }
        public Builder notes(String v) { r.notes = v; return this; }
        public Builder notificationIds(List<String> v) { r.notificationIds = v; return this; }
        public RetentionAction build() { return r; }
    }
}
