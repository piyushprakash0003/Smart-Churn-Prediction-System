package com.retention.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "alerts")
public class Alert {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private String id;
    private String customerId;
    private String customerName;
    private String type;
    private String message;
    private String riskLevel;
    private double churnProbability;
    private boolean read = false;
    private String tenantId;
    private LocalDateTime createdAt = LocalDateTime.now();

    public Alert() {}

    public static Builder builder() { return new Builder(); }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getCustomerId() { return customerId; }
    public void setCustomerId(String customerId) { this.customerId = customerId; }
    public String getCustomerName() { return customerName; }
    public void setCustomerName(String customerName) { this.customerName = customerName; }
    public String getType() { return type; }
    public void setType(String type) { this.type = type; }
    public String getMessage() { return message; }
    public void setMessage(String message) { this.message = message; }
    public String getRiskLevel() { return riskLevel; }
    public void setRiskLevel(String riskLevel) { this.riskLevel = riskLevel; }
    public double getChurnProbability() { return churnProbability; }
    public void setChurnProbability(double churnProbability) { this.churnProbability = churnProbability; }
    public boolean isRead() { return read; }
    public void setRead(boolean read) { this.read = read; }
    public String getTenantId() { return tenantId; }
    public void setTenantId(String tenantId) { this.tenantId = tenantId; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    public static class Builder {
        private final Alert a = new Alert();
        public Builder customerId(String v) { a.customerId = v; return this; }
        public Builder customerName(String v) { a.customerName = v; return this; }
        public Builder type(String v) { a.type = v; return this; }
        public Builder message(String v) { a.message = v; return this; }
        public Builder riskLevel(String v) { a.riskLevel = v; return this; }
        public Builder churnProbability(double v) { a.churnProbability = v; return this; }
        public Builder tenantId(String v) { a.tenantId = v; return this; }
        public Alert build() { return a; }
    }
}
