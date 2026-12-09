package com.retention.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "threshold_configs")
public class ThresholdConfig {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private String id;
    private String datasetId;
    private String userId;
    private double usageThreshold; // min usage to consider customer active
    private double spendThreshold; // min spend to consider valuable
    private String timePeriod; // MONTHLY, QUARTERLY, YEARLY
    private boolean lowValueFilterEnabled;
    private int minRowsThreshold; // minimum rows for model training
    private double trainingDataSplitRatio; // 0.8 = 80% train, 20% test
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    // Constructor
    public ThresholdConfig() {}

    public ThresholdConfig(String datasetId, String userId) {
        this.datasetId = datasetId;
        this.userId = userId;
        this.usageThreshold = 100.0;
        this.spendThreshold = 50.0;
        this.timePeriod = "MONTHLY";
        this.lowValueFilterEnabled = false;
        this.minRowsThreshold = 100;
        this.trainingDataSplitRatio = 0.8;
        this.createdAt = LocalDateTime.now();
        this.updatedAt = LocalDateTime.now();
    }

    // Builder pattern
    public static class Builder {
        private ThresholdConfig config;

        public Builder() {
            config = new ThresholdConfig();
        }

        public Builder datasetId(String id) { config.datasetId = id; return this; }
        public Builder userId(String id) { config.userId = id; return this; }
        public Builder usageThreshold(double t) { config.usageThreshold = t; return this; }
        public Builder spendThreshold(double t) { config.spendThreshold = t; return this; }
        public Builder timePeriod(String p) { config.timePeriod = p; return this; }
        public Builder lowValueFilterEnabled(boolean e) { config.lowValueFilterEnabled = e; return this; }
        public Builder minRowsThreshold(int t) { config.minRowsThreshold = t; return this; }
        public Builder trainingDataSplitRatio(double r) { config.trainingDataSplitRatio = r; return this; }

        public ThresholdConfig build() {
            config.updatedAt = LocalDateTime.now();
            return config;
        }
    }

    // Getters and Setters
    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getDatasetId() { return datasetId; }
    public void setDatasetId(String datasetId) { this.datasetId = datasetId; }

    public String getUserId() { return userId; }
    public void setUserId(String userId) { this.userId = userId; }

    public double getUsageThreshold() { return usageThreshold; }
    public void setUsageThreshold(double usageThreshold) { this.usageThreshold = usageThreshold; }

    public double getSpendThreshold() { return spendThreshold; }
    public void setSpendThreshold(double spendThreshold) { this.spendThreshold = spendThreshold; }

    public String getTimePeriod() { return timePeriod; }
    public void setTimePeriod(String timePeriod) { this.timePeriod = timePeriod; }

    public boolean isLowValueFilterEnabled() { return lowValueFilterEnabled; }
    public void setLowValueFilterEnabled(boolean lowValueFilterEnabled) { this.lowValueFilterEnabled = lowValueFilterEnabled; }

    public int getMinRowsThreshold() { return minRowsThreshold; }
    public void setMinRowsThreshold(int minRowsThreshold) { this.minRowsThreshold = minRowsThreshold; }

    public double getTrainingDataSplitRatio() { return trainingDataSplitRatio; }
    public void setTrainingDataSplitRatio(double trainingDataSplitRatio) { this.trainingDataSplitRatio = trainingDataSplitRatio; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
}
