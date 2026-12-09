package com.retention.dto;

import jakarta.validation.constraints.NotBlank;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;

public class CustomerDto {

    public static class CreateRequest {
        private String customerId;
        @NotBlank private String name;
        private String email;
        private String phone;
        private double tenure;
        private double monthlyCharges;
        private double totalCharges;
        private int contract;
        private int internetService;

        public String getCustomerId() { return customerId; }
        public void setCustomerId(String v) { this.customerId = v; }
        public String getName() { return name; }
        public void setName(String v) { this.name = v; }
        public String getEmail() { return email; }
        public void setEmail(String v) { this.email = v; }
        public String getPhone() { return phone; }
        public void setPhone(String v) { this.phone = v; }
        public double getTenure() { return tenure; }
        public void setTenure(double v) { this.tenure = v; }
        public double getMonthlyCharges() { return monthlyCharges; }
        public void setMonthlyCharges(double v) { this.monthlyCharges = v; }
        public double getTotalCharges() { return totalCharges; }
        public void setTotalCharges(double v) { this.totalCharges = v; }
        public int getContract() { return contract; }
        public void setContract(int v) { this.contract = v; }
        public int getInternetService() { return internetService; }
        public void setInternetService(int v) { this.internetService = v; }
    }

    public static class Response {
        private String id;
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
        private String businessExplanation;
        private List<Map<String, Object>> shapExplanation;
        private List<String> recommendations;
        private String status;
        private String createdAt;
        private String lastPredictedAt;
        private List<PredictionHistoryItem> predictionHistory;

        public Response() {}
        public static Builder builder() { return new Builder(); }

        public String getId() { return id; }
        public String getCustomerId() { return customerId; }
        public String getName() { return name; }
        public String getEmail() { return email; }
        public String getPhone() { return phone; }
        public double getTenure() { return tenure; }
        public double getMonthlyCharges() { return monthlyCharges; }
        public double getTotalCharges() { return totalCharges; }
        public int getContract() { return contract; }
        public int getInternetService() { return internetService; }
        public double getChurnProbability() { return churnProbability; }
        public boolean isChurnPrediction() { return churnPrediction; }
        public String getRiskLevel() { return riskLevel; }
        public double getConfidenceScore() { return confidenceScore; }
        public String getBusinessExplanation() { return businessExplanation; }
        public List<Map<String, Object>> getShapExplanation() { return shapExplanation; }
        public List<String> getRecommendations() { return recommendations; }
        public String getStatus() { return status; }
        public String getCreatedAt() { return createdAt; }
        public String getLastPredictedAt() { return lastPredictedAt; }
        public List<PredictionHistoryItem> getPredictionHistory() { return predictionHistory; }

        public static class Builder {
            private final Response r = new Response();
            public Builder id(String v) { r.id = v; return this; }
            public Builder customerId(String v) { r.customerId = v; return this; }
            public Builder name(String v) { r.name = v; return this; }
            public Builder email(String v) { r.email = v; return this; }
            public Builder phone(String v) { r.phone = v; return this; }
            public Builder tenure(double v) { r.tenure = v; return this; }
            public Builder monthlyCharges(double v) { r.monthlyCharges = v; return this; }
            public Builder totalCharges(double v) { r.totalCharges = v; return this; }
            public Builder contract(int v) { r.contract = v; return this; }
            public Builder internetService(int v) { r.internetService = v; return this; }
            public Builder churnProbability(double v) { r.churnProbability = v; return this; }
            public Builder churnPrediction(boolean v) { r.churnPrediction = v; return this; }
            public Builder riskLevel(String v) { r.riskLevel = v; return this; }
            public Builder confidenceScore(double v) { r.confidenceScore = v; return this; }
            public Builder businessExplanation(String v) { r.businessExplanation = v; return this; }
            public Builder shapExplanation(List<Map<String, Object>> v) { r.shapExplanation = v; return this; }
            public Builder recommendations(List<String> v) { r.recommendations = v; return this; }
            public Builder status(String v) { r.status = v; return this; }
            public Builder createdAt(String v) { r.createdAt = v; return this; }
            public Builder lastPredictedAt(String v) { r.lastPredictedAt = v; return this; }
            public Builder predictionHistory(List<PredictionHistoryItem> v) { r.predictionHistory = v; return this; }
            public Response build() { return r; }
        }
    }

    public static class UpdateStatusRequest {
        private String status;

        public String getStatus() { return status; }
        public void setStatus(String status) { this.status = status; }
    }

    public static class BulkImportRequest {
        private List<BulkImportCustomer> customers = new ArrayList<>();

        public List<BulkImportCustomer> getCustomers() { return customers; }
        public void setCustomers(List<BulkImportCustomer> customers) { this.customers = customers; }
    }

    public static class BulkImportCustomer {
        private String customerId;
        private String name;
        private String email;
        private String phone;
        private double tenure;
        private double monthlyCharges;
        private double totalCharges;
        private int contract;
        private int internetService;

        public String getCustomerId() { return customerId; }
        public void setCustomerId(String customerId) { this.customerId = customerId; }
        public String getName() { return name; }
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
    }

    public static class PredictionHistoryItem {
        private String timestamp;
        private double churnProbability;
        private String riskLevel;
        private String modelVersion;

        public String getTimestamp() { return timestamp; }
        public double getChurnProbability() { return churnProbability; }
        public String getRiskLevel() { return riskLevel; }
        public String getModelVersion() { return modelVersion; }

        public static Builder builder() { return new Builder(); }

        public static class Builder {
            private final PredictionHistoryItem item = new PredictionHistoryItem();
            public Builder timestamp(String value) { item.timestamp = value; return this; }
            public Builder churnProbability(double value) { item.churnProbability = value; return this; }
            public Builder riskLevel(String value) { item.riskLevel = value; return this; }
            public Builder modelVersion(String value) { item.modelVersion = value; return this; }
            public PredictionHistoryItem build() { return item; }
        }
    }

    public static class DashboardStats {
        private long totalCustomers;
        private long activeCustomers;
        private long churnedCustomers;
        private long highRiskCount;
        private long mediumRiskCount;
        private long lowRiskCount;
        private double avgChurnProbability;
        private double monthlyChurnRate;
        private double totalRevenue;
        private double revenueAtRisk;
        private List<Map<String, Object>> monthlyChurnTrend;
        private List<Map<String, Object>> riskDistribution;
        private long unreadAlerts;

        public DashboardStats() {}
        public static Builder builder() { return new Builder(); }

        public long getTotalCustomers() { return totalCustomers; }
        public long getActiveCustomers() { return activeCustomers; }
        public long getChurnedCustomers() { return churnedCustomers; }
        public long getHighRiskCount() { return highRiskCount; }
        public long getMediumRiskCount() { return mediumRiskCount; }
        public long getLowRiskCount() { return lowRiskCount; }
        public double getAvgChurnProbability() { return avgChurnProbability; }
        public double getMonthlyChurnRate() { return monthlyChurnRate; }
        public double getTotalRevenue() { return totalRevenue; }
        public double getRevenueAtRisk() { return revenueAtRisk; }
        public List<Map<String, Object>> getMonthlyChurnTrend() { return monthlyChurnTrend; }
        public List<Map<String, Object>> getRiskDistribution() { return riskDistribution; }
        public long getUnreadAlerts() { return unreadAlerts; }

        public static class Builder {
            private final DashboardStats s = new DashboardStats();
            public Builder totalCustomers(long v) { s.totalCustomers = v; return this; }
            public Builder activeCustomers(long v) { s.activeCustomers = v; return this; }
            public Builder churnedCustomers(long v) { s.churnedCustomers = v; return this; }
            public Builder highRiskCount(long v) { s.highRiskCount = v; return this; }
            public Builder mediumRiskCount(long v) { s.mediumRiskCount = v; return this; }
            public Builder lowRiskCount(long v) { s.lowRiskCount = v; return this; }
            public Builder avgChurnProbability(double v) { s.avgChurnProbability = v; return this; }
            public Builder monthlyChurnRate(double v) { s.monthlyChurnRate = v; return this; }
            public Builder totalRevenue(double v) { s.totalRevenue = v; return this; }
            public Builder revenueAtRisk(double v) { s.revenueAtRisk = v; return this; }
            public Builder monthlyChurnTrend(List<Map<String, Object>> v) { s.monthlyChurnTrend = v; return this; }
            public Builder riskDistribution(List<Map<String, Object>> v) { s.riskDistribution = v; return this; }
            public Builder unreadAlerts(long v) { s.unreadAlerts = v; return this; }
            public DashboardStats build() { return s; }
        }
    }

    public static class AdvancedAnalyticsResponse {
        private List<Map<String, Object>> churnByInternetService;
        private List<Map<String, Object>> revenueAtRisk;
        private List<Map<String, Object>> tenureDistribution;
        private List<Map<String, Object>> contractTypeBreakdown;
        private double averageTenure;

        public List<Map<String, Object>> getChurnByInternetService() { return churnByInternetService; }
        public List<Map<String, Object>> getRevenueAtRisk() { return revenueAtRisk; }
        public List<Map<String, Object>> getTenureDistribution() { return tenureDistribution; }
        public List<Map<String, Object>> getContractTypeBreakdown() { return contractTypeBreakdown; }
        public double getAverageTenure() { return averageTenure; }

        public static Builder builder() { return new Builder(); }

        public static class Builder {
            private final AdvancedAnalyticsResponse response = new AdvancedAnalyticsResponse();
            public Builder churnByInternetService(List<Map<String, Object>> value) { response.churnByInternetService = value; return this; }
            public Builder revenueAtRisk(List<Map<String, Object>> value) { response.revenueAtRisk = value; return this; }
            public Builder tenureDistribution(List<Map<String, Object>> value) { response.tenureDistribution = value; return this; }
            public Builder contractTypeBreakdown(List<Map<String, Object>> value) { response.contractTypeBreakdown = value; return this; }
            public Builder averageTenure(double value) { response.averageTenure = value; return this; }
            public AdvancedAnalyticsResponse build() { return response; }
        }
    }
}
