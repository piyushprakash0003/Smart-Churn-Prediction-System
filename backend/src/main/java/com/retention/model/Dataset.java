package com.retention.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;
import java.util.*;

@Entity
@Table(name = "datasets")
public class Dataset {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private String id;
    private String userId;
    private String fileName;
    private String uploadedAt = LocalDateTime.now().toString();
    private Long fileSize;
    private Integer totalRecords;

    @Convert(converter = ColumnMetadataConverter.class)
    @Column(columnDefinition = "TEXT")
    private List<ColumnMetadata> columns = new ArrayList<>();
    private String churnColumn;

    @Convert(converter = StringListConverter.class)
    @Column(columnDefinition = "TEXT")
    private List<String> featureColumns = new ArrayList<>();

    @Convert(converter = StringListConverter.class)
    @Column(columnDefinition = "TEXT")
    private List<String> suggestedMissingColumns = new ArrayList<>();
    private String domain;

    @Convert(converter = MapConverter.class)
    @Column(columnDefinition = "TEXT")
    private Map<String, Object> statistics = new HashMap<>();

    @Convert(converter = StringListConverter.class)
    @Column(columnDefinition = "TEXT")
    private List<String> rawData = new ArrayList<>(); // Store first 10 rows as JSON
    private LocalDateTime createdAt = LocalDateTime.now();
    private String status = "UPLOADED"; // UPLOADED, ANALYZING, READY, TRAINING, ERROR
    private boolean autoCleaned = false;
    private int rowCount = 0;
    private int columnCount = 0;

    @Converter
    public static class ColumnMetadataConverter implements AttributeConverter<List<ColumnMetadata>, String> {
        private final static com.fasterxml.jackson.databind.ObjectMapper mapper = new com.fasterxml.jackson.databind.ObjectMapper();

        @Override
        public String convertToDatabaseColumn(List<ColumnMetadata> attribute) {
            try {
                return mapper.writeValueAsString(attribute);
            } catch (Exception e) {
                return "[]";
            }
        }

        @Override
        public List<ColumnMetadata> convertToEntityAttribute(String dbData) {
            if (dbData == null || dbData.isEmpty()) {
                return new ArrayList<>();
            }
            try {
                return mapper.readValue(dbData, new com.fasterxml.jackson.core.type.TypeReference<List<ColumnMetadata>>() {});
            } catch (Exception e) {
                return new ArrayList<>();
            }
        }
    }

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
                return new ArrayList<>();
            }
            try {
                return mapper.readValue(dbData, new com.fasterxml.jackson.core.type.TypeReference<List<String>>() {});
            } catch (Exception e) {
                return new ArrayList<>();
            }
        }
    }

    @Converter
    public static class MapConverter implements AttributeConverter<Map<String, Object>, String> {
        private final static com.fasterxml.jackson.databind.ObjectMapper mapper = new com.fasterxml.jackson.databind.ObjectMapper();

        @Override
        public String convertToDatabaseColumn(Map<String, Object> attribute) {
            try {
                return mapper.writeValueAsString(attribute);
            } catch (Exception e) {
                return "{}";
            }
        }

        @Override
        public Map<String, Object> convertToEntityAttribute(String dbData) {
            if (dbData == null || dbData.isEmpty()) {
                return new HashMap<>();
            }
            try {
                return mapper.readValue(dbData, new com.fasterxml.jackson.core.type.TypeReference<Map<String, Object>>() {});
            } catch (Exception e) {
                return new HashMap<>();
            }
        }
    }

    public Dataset() {}

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getUserId() { return userId; }
    public void setUserId(String userId) { this.userId = userId; }
    public String getFileName() { return fileName; }
    public void setFileName(String fileName) { this.fileName = fileName; }
    public String getUploadedAt() { return uploadedAt; }
    public void setUploadedAt(String uploadedAt) { this.uploadedAt = uploadedAt; }
    public Long getFileSize() { return fileSize; }
    public void setFileSize(Long fileSize) { this.fileSize = fileSize; }
    public Integer getTotalRecords() { return totalRecords; }
    public void setTotalRecords(Integer totalRecords) { this.totalRecords = totalRecords; }
    public List<ColumnMetadata> getColumns() { return columns; }
    public void setColumns(List<ColumnMetadata> columns) { this.columns = columns; }
    public String getChurnColumn() { return churnColumn; }
    public void setChurnColumn(String churnColumn) { this.churnColumn = churnColumn; }
    public List<String> getFeatureColumns() { return featureColumns; }
    public void setFeatureColumns(List<String> featureColumns) { this.featureColumns = featureColumns; }
    public List<String> getSuggestedMissingColumns() { return suggestedMissingColumns; }
    public void setSuggestedMissingColumns(List<String> suggestedMissingColumns) { this.suggestedMissingColumns = suggestedMissingColumns; }
    public String getDomain() { return domain; }
    public void setDomain(String domain) { this.domain = domain; }
    public Map<String, Object> getStatistics() { return statistics; }
    public void setStatistics(Map<String, Object> statistics) { this.statistics = statistics; }
    public List<String> getRawData() { return rawData; }
    public void setRawData(List<String> rawData) { this.rawData = rawData; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public boolean isAutoCleaned() { return autoCleaned; }
    public void setAutoCleaned(boolean autoCleaned) { this.autoCleaned = autoCleaned; }
    public int getRowCount() { return rowCount; }
    public void setRowCount(int rowCount) { this.rowCount = rowCount; }
    public int getColumnCount() { return columnCount; }
    public void setColumnCount(int columnCount) { this.columnCount = columnCount; }

    public static class ColumnMetadata {
        private String name;
        private String type; // NUMERIC, CATEGORICAL, DATE, TEXT
        private Integer uniqueValues;
        private Double nullPercentage;
        private Object minValue;
        private Object maxValue;
        private List<String> sampleValues = new ArrayList<>();

        public ColumnMetadata() {}

        public String getName() { return name; }
        public void setName(String name) { this.name = name; }
        public String getType() { return type; }
        public void setType(String type) { this.type = type; }
        public Integer getUniqueValues() { return uniqueValues; }
        public void setUniqueValues(Integer uniqueValues) { this.uniqueValues = uniqueValues; }
        public Double getNullPercentage() { return nullPercentage; }
        public void setNullPercentage(Double nullPercentage) { this.nullPercentage = nullPercentage; }
        public Object getMinValue() { return minValue; }
        public void setMinValue(Object minValue) { this.minValue = minValue; }
        public Object getMaxValue() { return maxValue; }
        public void setMaxValue(Object maxValue) { this.maxValue = maxValue; }
        public List<String> getSampleValues() { return sampleValues; }
        public void setSampleValues(List<String> sampleValues) { this.sampleValues = sampleValues; }
    }
}
