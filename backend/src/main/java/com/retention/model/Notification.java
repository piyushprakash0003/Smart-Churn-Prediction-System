package com.retention.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "notifications")
public class Notification {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private String id;
    private String customerId;
    private String tenantId;
    private String channel; // EMAIL, SMS, IN_APP, PUSH
    private String type; // OFFER, FOLLOW_UP, ESCALATION, INFORMATIONAL
    private String status; // PENDING, SENT, FAILED, OPENED, CLICKED
    private String subject;
    private String message;
    private String recipientEmail;
    private String recipientPhone;
    private String templateId;

    @Convert(converter = TemplateDataConverter.class)
    @Column(columnDefinition = "TEXT")
    private java.util.Map<String, Object> templateData;
    private LocalDateTime scheduledAt;
    private LocalDateTime sentAt;
    private LocalDateTime openedAt;
    private String failureReason;
    private int retryCount = 0;
    private LocalDateTime createdAt = LocalDateTime.now();
    private LocalDateTime updatedAt = LocalDateTime.now();

    @Converter
    public static class TemplateDataConverter implements AttributeConverter<java.util.Map<String, Object>, String> {
        private final static com.fasterxml.jackson.databind.ObjectMapper mapper = new com.fasterxml.jackson.databind.ObjectMapper();

        @Override
        public String convertToDatabaseColumn(java.util.Map<String, Object> attribute) {
            try {
                return mapper.writeValueAsString(attribute);
            } catch (Exception e) {
                return "{}";
            }
        }

        @Override
        public java.util.Map<String, Object> convertToEntityAttribute(String dbData) {
            if (dbData == null || dbData.isEmpty()) {
                return new java.util.HashMap<>();
            }
            try {
                return mapper.readValue(dbData, new com.fasterxml.jackson.core.type.TypeReference<java.util.Map<String, Object>>() {});
            } catch (Exception e) {
                return new java.util.HashMap<>();
            }
        }
    }

    public Notification() {}

    public static Builder builder() { return new Builder(); }

    // Getters and Setters
    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    
    public String getCustomerId() { return customerId; }
    public void setCustomerId(String customerId) { this.customerId = customerId; }
    
    public String getTenantId() { return tenantId; }
    public void setTenantId(String tenantId) { this.tenantId = tenantId; }
    
    public String getChannel() { return channel; }
    public void setChannel(String channel) { this.channel = channel; }
    
    public String getType() { return type; }
    public void setType(String type) { this.type = type; }
    
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    
    public String getSubject() { return subject; }
    public void setSubject(String subject) { this.subject = subject; }
    
    public String getMessage() { return message; }
    public void setMessage(String message) { this.message = message; }
    
    public String getRecipientEmail() { return recipientEmail; }
    public void setRecipientEmail(String recipientEmail) { this.recipientEmail = recipientEmail; }
    
    public String getRecipientPhone() { return recipientPhone; }
    public void setRecipientPhone(String recipientPhone) { this.recipientPhone = recipientPhone; }
    
    public String getTemplateId() { return templateId; }
    public void setTemplateId(String templateId) { this.templateId = templateId; }
    
    public java.util.Map<String, Object> getTemplateData() { return templateData; }
    public void setTemplateData(java.util.Map<String, Object> templateData) { this.templateData = templateData; }
    
    public LocalDateTime getScheduledAt() { return scheduledAt; }
    public void setScheduledAt(LocalDateTime scheduledAt) { this.scheduledAt = scheduledAt; }
    
    public LocalDateTime getSentAt() { return sentAt; }
    public void setSentAt(LocalDateTime sentAt) { this.sentAt = sentAt; }
    
    public LocalDateTime getOpenedAt() { return openedAt; }
    public void setOpenedAt(LocalDateTime openedAt) { this.openedAt = openedAt; }
    
    public String getFailureReason() { return failureReason; }
    public void setFailureReason(String failureReason) { this.failureReason = failureReason; }
    
    public int getRetryCount() { return retryCount; }
    public void setRetryCount(int retryCount) { this.retryCount = retryCount; }
    
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
    
    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }

    // Builder pattern
    public static class Builder {
        private final Notification n = new Notification();
        public Builder customerId(String v) { n.customerId = v; return this; }
        public Builder tenantId(String v) { n.tenantId = v; return this; }
        public Builder channel(String v) { n.channel = v; return this; }
        public Builder type(String v) { n.type = v; return this; }
        public Builder status(String v) { n.status = v; return this; }
        public Builder subject(String v) { n.subject = v; return this; }
        public Builder message(String v) { n.message = v; return this; }
        public Builder recipientEmail(String v) { n.recipientEmail = v; return this; }
        public Builder recipientPhone(String v) { n.recipientPhone = v; return this; }
        public Builder templateId(String v) { n.templateId = v; return this; }
        public Builder templateData(java.util.Map<String, Object> v) { n.templateData = v; return this; }
        public Builder scheduledAt(LocalDateTime v) { n.scheduledAt = v; return this; }
        public Notification build() { return n; }
    }
}
