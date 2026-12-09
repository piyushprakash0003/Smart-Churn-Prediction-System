package com.retention.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "custom_columns")
public class CustomColumn {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private String id;
    private String datasetId;
    private String userId;
    private String columnName;
    private String dataType; // NUMERIC, CATEGORICAL, DATE, TEXT
    private String formula; // e.g., "A + B", "A / B", "IF(A > 100, 'HIGH', 'LOW')"
    private String description;
    private String usageType; // FEATURE, TARGET, METADATA
    private boolean active;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    // Constructor
    public CustomColumn() {}

    public CustomColumn(String datasetId, String userId, String columnName) {
        this.datasetId = datasetId;
        this.userId = userId;
        this.columnName = columnName;
        this.active = true;
        this.createdAt = LocalDateTime.now();
        this.updatedAt = LocalDateTime.now();
    }

    // Builder pattern
    public static class Builder {
        private CustomColumn column;

        public Builder() {
            column = new CustomColumn();
        }

        public Builder datasetId(String id) { column.datasetId = id; return this; }
        public Builder userId(String id) { column.userId = id; return this; }
        public Builder columnName(String name) { column.columnName = name; return this; }
        public Builder dataType(String type) { column.dataType = type; return this; }
        public Builder formula(String f) { column.formula = f; return this; }
        public Builder description(String d) { column.description = d; return this; }
        public Builder usageType(String t) { column.usageType = t; return this; }
        public Builder active(boolean a) { column.active = a; return this; }

        public CustomColumn build() {
            column.updatedAt = LocalDateTime.now();
            return column;
        }
    }

    // Getters and Setters
    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getDatasetId() { return datasetId; }
    public void setDatasetId(String datasetId) { this.datasetId = datasetId; }

    public String getUserId() { return userId; }
    public void setUserId(String userId) { this.userId = userId; }

    public String getColumnName() { return columnName; }
    public void setColumnName(String columnName) { this.columnName = columnName; }

    public String getDataType() { return dataType; }
    public void setDataType(String dataType) { this.dataType = dataType; }

    public String getFormula() { return formula; }
    public void setFormula(String formula) { this.formula = formula; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public String getUsageType() { return usageType; }
    public void setUsageType(String usageType) { this.usageType = usageType; }

    public boolean isActive() { return active; }
    public void setActive(boolean active) { this.active = active; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
}
