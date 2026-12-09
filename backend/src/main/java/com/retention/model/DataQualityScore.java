package com.retention.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@Entity
@Table(name = "data_quality_scores")
public class DataQualityScore {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private String id;
    private String datasetId;
    private String userId;
    private int overallScore; // 0-100
    private int rowCount;
    private int columnCount;
    private double missingValuesPercent;
    private int duplicateRowCount;
    @Convert(converter = IssuesConverter.class)
    @Column(columnDefinition = "TEXT")
    private List<DataQualityIssue> issues;

    @Convert(converter = ColumnScoresConverter.class)
    @Column(columnDefinition = "TEXT")
    private Map<String, Integer> columnScores; // Each column's quality score
    private String recommendation; // "EXCELLENT", "GOOD", "ACCEPTABLE", "POOR"
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    @Converter
    public static class IssuesConverter implements AttributeConverter<List<DataQualityIssue>, String> {
        private final static com.fasterxml.jackson.databind.ObjectMapper mapper = new com.fasterxml.jackson.databind.ObjectMapper();

        @Override
        public String convertToDatabaseColumn(List<DataQualityIssue> attribute) {
            try {
                return mapper.writeValueAsString(attribute);
            } catch (Exception e) {
                return "[]";
            }
        }

        @Override
        public List<DataQualityIssue> convertToEntityAttribute(String dbData) {
            if (dbData == null || dbData.isEmpty()) {
                return new java.util.ArrayList<>();
            }
            try {
                return mapper.readValue(dbData, new com.fasterxml.jackson.core.type.TypeReference<List<DataQualityIssue>>() {});
            } catch (Exception e) {
                return new java.util.ArrayList<>();
            }
        }
    }

    @Converter
    public static class ColumnScoresConverter implements AttributeConverter<Map<String, Integer>, String> {
        private final static com.fasterxml.jackson.databind.ObjectMapper mapper = new com.fasterxml.jackson.databind.ObjectMapper();

        @Override
        public String convertToDatabaseColumn(Map<String, Integer> attribute) {
            try {
                return mapper.writeValueAsString(attribute);
            } catch (Exception e) {
                return "{}";
            }
        }

        @Override
        public Map<String, Integer> convertToEntityAttribute(String dbData) {
            if (dbData == null || dbData.isEmpty()) {
                return new java.util.HashMap<>();
            }
            try {
                return mapper.readValue(dbData, new com.fasterxml.jackson.core.type.TypeReference<Map<String, Integer>>() {});
            } catch (Exception e) {
                return new java.util.HashMap<>();
            }
        }
    }

    // Constructor
    public DataQualityScore() {}

    public DataQualityScore(String datasetId, String userId) {
        this.datasetId = datasetId;
        this.userId = userId;
        this.createdAt = LocalDateTime.now();
        this.updatedAt = LocalDateTime.now();
    }

    // Builder pattern
    public static class Builder {
        private DataQualityScore score;

        public Builder() {
            score = new DataQualityScore();
        }

        public Builder datasetId(String id) { score.datasetId = id; return this; }
        public Builder userId(String id) { score.userId = id; return this; }
        public Builder overallScore(int s) { score.overallScore = s; return this; }
        public Builder rowCount(int c) { score.rowCount = c; return this; }
        public Builder columnCount(int c) { score.columnCount = c; return this; }
        public Builder missingValuesPercent(double p) { score.missingValuesPercent = p; return this; }
        public Builder duplicateRowCount(int c) { score.duplicateRowCount = c; return this; }
        public Builder issues(List<DataQualityIssue> i) { score.issues = i; return this; }
        public Builder columnScores(Map<String, Integer> s) { score.columnScores = s; return this; }
        public Builder recommendation(String r) { score.recommendation = r; return this; }

        public DataQualityScore build() {
            score.updatedAt = LocalDateTime.now();
            return score;
        }
    }

    // Getters and Setters
    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getDatasetId() { return datasetId; }
    public void setDatasetId(String datasetId) { this.datasetId = datasetId; }

    public String getUserId() { return userId; }
    public void setUserId(String userId) { this.userId = userId; }

    public int getOverallScore() { return overallScore; }
    public void setOverallScore(int overallScore) { this.overallScore = overallScore; }

    public int getRowCount() { return rowCount; }
    public void setRowCount(int rowCount) { this.rowCount = rowCount; }

    public int getColumnCount() { return columnCount; }
    public void setColumnCount(int columnCount) { this.columnCount = columnCount; }

    public double getMissingValuesPercent() { return missingValuesPercent; }
    public void setMissingValuesPercent(double missingValuesPercent) { this.missingValuesPercent = missingValuesPercent; }

    public int getDuplicateRowCount() { return duplicateRowCount; }
    public void setDuplicateRowCount(int duplicateRowCount) { this.duplicateRowCount = duplicateRowCount; }

    public List<DataQualityIssue> getIssues() { return issues; }
    public void setIssues(List<DataQualityIssue> issues) { this.issues = issues; }

    public Map<String, Integer> getColumnScores() { return columnScores; }
    public void setColumnScores(Map<String, Integer> columnScores) { this.columnScores = columnScores; }

    public String getRecommendation() { return recommendation; }
    public void setRecommendation(String recommendation) { this.recommendation = recommendation; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
}
