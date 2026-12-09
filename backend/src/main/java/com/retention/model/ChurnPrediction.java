package com.retention.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "churn_predictions")
public class ChurnPrediction {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private String id;

    @Column(nullable = false)
    private String customerId;

    private double churnProbability;
    private String riskLevel;
    private double confidenceScore;
    private String modelVersion;
    private LocalDateTime predictedAt = LocalDateTime.now();
    private String tenantId;

    public ChurnPrediction() {}

    public static Builder builder() { return new Builder(); }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getCustomerId() { return customerId; }
    public void setCustomerId(String customerId) { this.customerId = customerId; }

    public double getChurnProbability() { return churnProbability; }
    public void setChurnProbability(double churnProbability) { this.churnProbability = churnProbability; }

    public String getRiskLevel() { return riskLevel; }
    public void setRiskLevel(String riskLevel) { this.riskLevel = riskLevel; }

    public double getConfidenceScore() { return confidenceScore; }
    public void setConfidenceScore(double confidenceScore) { this.confidenceScore = confidenceScore; }

    public String getModelVersion() { return modelVersion; }
    public void setModelVersion(String modelVersion) { this.modelVersion = modelVersion; }

    public LocalDateTime getPredictedAt() { return predictedAt; }
    public void setPredictedAt(LocalDateTime predictedAt) { this.predictedAt = predictedAt; }

    public String getTenantId() { return tenantId; }
    public void setTenantId(String tenantId) { this.tenantId = tenantId; }

    public static class Builder {
        private final ChurnPrediction p = new ChurnPrediction();
        public Builder customerId(String v) { p.customerId = v; return this; }
        public Builder churnProbability(double v) { p.churnProbability = v; return this; }
        public Builder riskLevel(String v) { p.riskLevel = v; return this; }
        public Builder confidenceScore(double v) { p.confidenceScore = v; return this; }
        public Builder modelVersion(String v) { p.modelVersion = v; return this; }
        public Builder tenantId(String v) { p.tenantId = v; return this; }
        public ChurnPrediction build() { return p; }
    }
}
