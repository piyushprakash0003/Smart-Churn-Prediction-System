package com.retention.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;

@Entity
@Table(name = "customers")
public class Customer {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private String id;

    @Column(unique = true)
    private String customerId;

    private String name;
    private String email;
    private String phone;
    private double tenure;
    private double monthlyCharges;
    private double totalCharges;
    private int contract;
    private int internetService;
    private double churnProbability;
    private boolean churnPrediction;
    private String riskLevel;
    private double confidenceScore;
    
    @Column(length = 2000)
    private String businessExplanation;

    @Convert(converter = ShapExplanationConverter.class)
    @Column(columnDefinition = "TEXT")
    private List<Map<String, Object>> shapExplanation = new ArrayList<>();

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "customer_recommendations", joinColumns = @JoinColumn(name = "customer_id"))
    @Column(name = "recommendation", length = 1000)
    private List<String> recommendations = new ArrayList<>();

    private String status = "ACTIVE";
    private String tenantId;
    private LocalDateTime createdAt = LocalDateTime.now();
    private LocalDateTime updatedAt;
    private LocalDateTime lastPredictedAt;

    private boolean manualOverride = false;

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "customer_prediction_history", joinColumns = @JoinColumn(name = "customer_id"))
    private List<PredictionHistoryEntry> predictionHistory = new ArrayList<>();

    @Converter
    public static class ShapExplanationConverter implements AttributeConverter<List<Map<String, Object>>, String> {
        private final static com.fasterxml.jackson.databind.ObjectMapper mapper = new com.fasterxml.jackson.databind.ObjectMapper();

        @Override
        public String convertToDatabaseColumn(List<Map<String, Object>> attribute) {
            try {
                return mapper.writeValueAsString(attribute);
            } catch (Exception e) {
                return "[]";
            }
        }

        @Override
        public List<Map<String, Object>> convertToEntityAttribute(String dbData) {
            if (dbData == null || dbData.isEmpty()) {
                return new ArrayList<>();
            }
            try {
                return mapper.readValue(dbData, new com.fasterxml.jackson.core.type.TypeReference<List<Map<String, Object>>>() {});
            } catch (Exception e) {
                return new ArrayList<>();
            }
        }
    }

    public Customer() {}

    public static Builder builder() { return new Builder(); }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getCustomerId() { return customerId; }
    public void setCustomerId(String customerId) { this.customerId = customerId; }
    public String getName() { return name; }
    public String getCustomerName() { return name; } // Alias for consistency
    public void setName(String name) { this.name = name; }
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }
    public double getTenure() { return tenure; }
    public void setTenure(double tenure) { this.tenure = tenure; }
    public double getMonthlyCharges() { return monthlyCharges; }
    public void setMonthlyCharges(double monthlyCharges) { this.monthlyCharges = monthlyCharges; }
    public double getTotalCharges() { return totalCharges; }
    public void setTotalCharges(double totalCharges) { this.totalCharges = totalCharges; }
    public int getContract() { return contract; }
    public void setContract(int contract) { this.contract = contract; }
    public int getInternetService() { return internetService; }
    public void setInternetService(int internetService) { this.internetService = internetService; }
    public double getChurnProbability() { return churnProbability; }
    public void setChurnProbability(double churnProbability) { this.churnProbability = churnProbability; }
    public boolean isChurnPrediction() { return churnPrediction; }
    public void setChurnPrediction(boolean churnPrediction) { this.churnPrediction = churnPrediction; }
    public String getRiskLevel() { return riskLevel; }
    public void setRiskLevel(String riskLevel) { this.riskLevel = riskLevel; }
    public double getConfidenceScore() { return confidenceScore; }
    public void setConfidenceScore(double confidenceScore) { this.confidenceScore = confidenceScore; }
    public String getBusinessExplanation() { return businessExplanation; }
    public void setBusinessExplanation(String businessExplanation) { this.businessExplanation = businessExplanation; }
    public List<Map<String, Object>> getShapExplanation() { return shapExplanation; }
    public void setShapExplanation(List<Map<String, Object>> shapExplanation) { this.shapExplanation = shapExplanation; }
    public List<String> getRecommendations() { return recommendations; }
    public void setRecommendations(List<String> recommendations) { this.recommendations = recommendations; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public String getTenantId() { return tenantId; }
    public void setTenantId(String tenantId) { this.tenantId = tenantId; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
    public LocalDateTime getLastPredictedAt() { return lastPredictedAt; }
    public void setLastPredictedAt(LocalDateTime lastPredictedAt) { this.lastPredictedAt = lastPredictedAt; }
    public List<PredictionHistoryEntry> getPredictionHistory() { return predictionHistory; }
    public void setPredictionHistory(List<PredictionHistoryEntry> predictionHistory) { this.predictionHistory = predictionHistory; }

    public boolean isManualOverride() { return manualOverride; }
    public void setManualOverride(boolean manualOverride) { this.manualOverride = manualOverride; }

    @Embeddable
    public static class PredictionHistoryEntry {
        private LocalDateTime timestamp;
        private double churnProbability;
        private String riskLevel;
        private String modelVersion;

        public PredictionHistoryEntry() {}

        public PredictionHistoryEntry(LocalDateTime timestamp, double churnProbability, String riskLevel, String modelVersion) {
            this.timestamp = timestamp;
            this.churnProbability = churnProbability;
            this.riskLevel = riskLevel;
            this.modelVersion = modelVersion;
        }

        public LocalDateTime getTimestamp() { return timestamp; }
        public void setTimestamp(LocalDateTime timestamp) { this.timestamp = timestamp; }
        public double getChurnProbability() { return churnProbability; }
        public void setChurnProbability(double churnProbability) { this.churnProbability = churnProbability; }
        public String getRiskLevel() { return riskLevel; }
        public void setRiskLevel(String riskLevel) { this.riskLevel = riskLevel; }
        public String getModelVersion() { return modelVersion; }
        public void setModelVersion(String modelVersion) { this.modelVersion = modelVersion; }
    }

    public static class Builder {
        private final Customer c = new Customer();
        public Builder customerId(String v) { c.customerId = v; return this; }
        public Builder name(String v) { c.name = v; return this; }
        public Builder email(String v) { c.email = v; return this; }
        public Builder phone(String v) { c.phone = v; return this; }
        public Builder tenure(double v) { c.tenure = v; return this; }
        public Builder monthlyCharges(double v) { c.monthlyCharges = v; return this; }
        public Builder totalCharges(double v) { c.totalCharges = v; return this; }
        public Builder contract(int v) { c.contract = v; return this; }
        public Builder internetService(int v) { c.internetService = v; return this; }
        public Builder churnProbability(double v) { c.churnProbability = v; return this; }
        public Builder churnPrediction(boolean v) { c.churnPrediction = v; return this; }
        public Builder riskLevel(String v) { c.riskLevel = v; return this; }
        public Builder confidenceScore(double v) { c.confidenceScore = v; return this; }
        public Builder businessExplanation(String v) { c.businessExplanation = v; return this; }
        public Builder shapExplanation(List<Map<String, Object>> v) { c.shapExplanation = v; return this; }
        public Builder recommendations(List<String> v) { c.recommendations = v; return this; }
        public Builder status(String v) { c.status = v; return this; }
        public Builder tenantId(String v) { c.tenantId = v; return this; }
        public Builder lastPredictedAt(LocalDateTime v) { c.lastPredictedAt = v; return this; }
        public Builder manualOverride(boolean v) { c.manualOverride = v; return this; }
        public Builder predictionHistory(List<PredictionHistoryEntry> v) { c.predictionHistory = v; return this; }
        public Customer build() { return c; }
    }
}
