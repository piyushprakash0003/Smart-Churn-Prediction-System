package com.retention.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "high_risk_customers")
public class HighRiskCustomer {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private String id;

    @Column(unique = true, nullable = false)
    private String customerId;

    private String name;
    private String email;
    private String phone;
    private String region;
    private String subscriptionPlan;
    private double monthlySpend;
    private double churnProbability;
    private String riskLevel; // CRITICAL, HIGH, MEDIUM, LOW
    private LocalDateTime lastLogin;
    private LocalDateTime lastActivity;
    private String customerResponseStatus = "No Response"; // Responded, No Response, Interested, Retained, Follow-up Pending, Churned
    
    @Column(length = 2000)
    private String aiRecommendation;
    private String assignedTeamMember;
    private String followUpStatus = "PENDING"; // PENDING, CONTACTED, RESOLVED
    private String tenantId;
    private LocalDateTime updatedAt = LocalDateTime.now();

    public HighRiskCustomer() {}

    public static Builder builder() { return new Builder(); }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getCustomerId() { return customerId; }
    public void setCustomerId(String customerId) { this.customerId = customerId; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }

    public String getRegion() { return region; }
    public void setRegion(String region) { this.region = region; }

    public String getSubscriptionPlan() { return subscriptionPlan; }
    public void setSubscriptionPlan(String subscriptionPlan) { this.subscriptionPlan = subscriptionPlan; }

    public double getMonthlySpend() { return monthlySpend; }
    public void setMonthlySpend(double monthlySpend) { this.monthlySpend = monthlySpend; }

    public double getChurnProbability() { return churnProbability; }
    public void setChurnProbability(double churnProbability) { this.churnProbability = churnProbability; }

    public String getRiskLevel() { return riskLevel; }
    public void setRiskLevel(String riskLevel) { this.riskLevel = riskLevel; }

    public LocalDateTime getLastLogin() { return lastLogin; }
    public void setLastLogin(LocalDateTime lastLogin) { this.lastLogin = lastLogin; }

    public LocalDateTime getLastActivity() { return lastActivity; }
    public void setLastActivity(LocalDateTime lastActivity) { this.lastActivity = lastActivity; }

    public String getCustomerResponseStatus() { return customerResponseStatus; }
    public void setCustomerResponseStatus(String customerResponseStatus) { this.customerResponseStatus = customerResponseStatus; }

    public String getAiRecommendation() { return aiRecommendation; }
    public void setAiRecommendation(String aiRecommendation) { this.aiRecommendation = aiRecommendation; }

    public String getAssignedTeamMember() { return assignedTeamMember; }
    public void setAssignedTeamMember(String assignedTeamMember) { this.assignedTeamMember = assignedTeamMember; }

    public String getFollowUpStatus() { return followUpStatus; }
    public void setFollowUpStatus(String followUpStatus) { this.followUpStatus = followUpStatus; }

    public String getTenantId() { return tenantId; }
    public void setTenantId(String tenantId) { this.tenantId = tenantId; }

    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }

    public static class Builder {
        private final HighRiskCustomer h = new HighRiskCustomer();
        public Builder customerId(String v) { h.customerId = v; return this; }
        public Builder name(String v) { h.name = v; return this; }
        public Builder email(String v) { h.email = v; return this; }
        public Builder phone(String v) { h.phone = v; return this; }
        public Builder region(String v) { h.region = v; return this; }
        public Builder subscriptionPlan(String v) { h.subscriptionPlan = v; return this; }
        public Builder monthlySpend(double v) { h.monthlySpend = v; return this; }
        public Builder churnProbability(double v) { h.churnProbability = v; return this; }
        public Builder riskLevel(String v) { h.riskLevel = v; return this; }
        public Builder lastLogin(LocalDateTime v) { h.lastLogin = v; return this; }
        public Builder lastActivity(LocalDateTime v) { h.lastActivity = v; return this; }
        public Builder customerResponseStatus(String v) { h.customerResponseStatus = v; return this; }
        public Builder aiRecommendation(String v) { h.aiRecommendation = v; return this; }
        public Builder assignedTeamMember(String v) { h.assignedTeamMember = v; return this; }
        public Builder followUpStatus(String v) { h.followUpStatus = v; return this; }
        public Builder tenantId(String v) { h.tenantId = v; return this; }
        public HighRiskCustomer build() { return h; }
    }
}
