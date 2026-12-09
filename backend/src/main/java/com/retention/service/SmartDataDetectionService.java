package com.retention.service;

import com.retention.model.Dataset;
import org.springframework.stereotype.Service;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.util.*;

@Service
public class SmartDataDetectionService {

    private static final List<String> CHURN_PATTERNS = Arrays.asList(
        "churn", "attrition", "status", "active", "inactive", "churned",
        "retention", "lost", "deactivated", "cancelled", "left"
    );

    private static final List<String> KEY_FEATURE_PATTERNS = Arrays.asList(
        "usage", "tenure", "contract", "monthly", "total", "payment",
        "service", "complaint", "interaction", "call", "frequency",
        "transaction", "visits", "engagement", "balance", "score"
    );

    private static final Map<String, List<String>> DOMAIN_INDICATORS = Map.of(
        "TELECOM", Arrays.asList("tenure", "contract", "internet", "service", "charges", "calls"),
        "BANKING", Arrays.asList("balance", "credit", "account", "transaction", "deposit", "loan"),
        "ECOMMERCE", Arrays.asList("order", "purchase", "items", "revenue", "category", "rating"),
        "SAAS", Arrays.asList("subscription", "usage", "seats", "api", "feature", "deployment"),
        "INSURANCE", Arrays.asList("policy", "premium", "claims", "coverage", "agent", "underwriting")
    );

    /**
     * Detect churn column from dataset
     */
    public String detectChurnColumn(Dataset dataset) {
        for (Dataset.ColumnMetadata col : dataset.getColumns()) {
            String colNameLower = col.getName().toLowerCase();

            // Check for exact matches
            if (CHURN_PATTERNS.stream().anyMatch(colNameLower::contains)) {
                // Verify it's categorical (few unique values)
                if ("CATEGORICAL".equals(col.getType()) && col.getUniqueValues() <= 5) {
                    return col.getName();
                }
            }
        }
        return null;
    }

    /**
     * Identify key feature columns
     */
    public List<String> identifyKeyFeatures(Dataset dataset, String churnColumn) {
        List<String> features = new ArrayList<>();

        for (Dataset.ColumnMetadata col : dataset.getColumns()) {
            if (col.getName().equals(churnColumn)) continue;

            String colNameLower = col.getName().toLowerCase();

            // Check if column name matches key feature patterns
            boolean isKeyFeature = KEY_FEATURE_PATTERNS.stream()
                .anyMatch(colNameLower::contains);

            if (isKeyFeature && ("NUMERIC".equals(col.getType()) || "CATEGORICAL".equals(col.getType()))) {
                features.add(col.getName());
            }
        }

        return features;
    }

    /**
     * Suggest missing columns based on domain and existing columns
     */
    public List<String> suggestMissingColumns(Dataset dataset, String detectedDomain) {
        List<String> suggestions = new ArrayList<>();
        Set<String> existingColumnsLower = new HashSet<>();

        for (Dataset.ColumnMetadata col : dataset.getColumns()) {
            existingColumnsLower.add(col.getName().toLowerCase());
        }

        // Get domain-specific suggestions
        List<String> domainColumns = DOMAIN_INDICATORS.getOrDefault(detectedDomain, new ArrayList<>());

        for (String domainCol : domainColumns) {
            if (!existingColumnsLower.contains(domainCol)) {
                suggestions.add("Add " + domainCol + " column for better predictions");
            }
        }

        // Generic suggestions
        if (!existingColumnsLower.contains("last_login")) {
            suggestions.add("Add last_login or last_activity date for engagement analysis");
        }
        if (!existingColumnsLower.contains("complaint") && !existingColumnsLower.contains("issue")) {
            suggestions.add("Add complaint_count or issue_count to track customer satisfaction");
        }
        if (!existingColumnsLower.contains("interaction") && !existingColumnsLower.contains("contact")) {
            suggestions.add("Add interaction_count or contact_frequency for engagement metrics");
        }

        return suggestions.stream().limit(5).toList();
    }

    /**
     * Detect domain/industry type based on column names
     */
    public String detectDomain(Dataset dataset) {
        Map<String, Integer> domainScores = new HashMap<>();

        Set<String> columnsLower = new HashSet<>();
        for (Dataset.ColumnMetadata col : dataset.getColumns()) {
            columnsLower.add(col.getName().toLowerCase());
        }

        for (Map.Entry<String, List<String>> domain : DOMAIN_INDICATORS.entrySet()) {
            int score = 0;
            for (String indicator : domain.getValue()) {
                if (columnsLower.stream().anyMatch(c -> c.contains(indicator))) {
                    score++;
                }
            }
            if (score > 0) {
                domainScores.put(domain.getKey(), score);
            }
        }

        return domainScores.entrySet().stream()
            .max(Map.Entry.comparingByValue())
            .map(Map.Entry::getKey)
            .orElse("GENERAL");
    }

    /**
     * Detect column type from sample values
     */
    public String detectColumnType(String columnName, List<String> sampleValues) {
        if (sampleValues == null || sampleValues.isEmpty()) {
            return "TEXT";
        }

        int numericCount = 0;
        int dateCount = 0;
        int totalCount = 0;

        for (String value : sampleValues) {
            if (value == null || value.trim().isEmpty()) continue;

            totalCount++;

            // Try numeric
            try {
                Double.parseDouble(value);
                numericCount++;
            } catch (NumberFormatException e) {
                // Not numeric
            }

            // Try date patterns
            if (isDate(value)) {
                dateCount++;
            }
        }

        if (totalCount == 0) return "TEXT";

        double numericPercentage = (double) numericCount / totalCount;
        double datePercentage = (double) dateCount / totalCount;

        if (numericPercentage > 0.7) return "NUMERIC";
        if (datePercentage > 0.7) return "DATE";

        // Check for categorical indicators (few unique values, text)
        if (columnName.toLowerCase().contains("status") || columnName.toLowerCase().contains("type")) {
            return "CATEGORICAL";
        }

        return "CATEGORICAL"; // Default to categorical for text
    }

    private boolean isDate(String value) {
        String[] patterns = {
            "\\d{4}-\\d{2}-\\d{2}",
            "\\d{2}/\\d{2}/\\d{4}",
            "\\d{2}-\\d{2}-\\d{4}",
            "\\d{1,2}/\\d{1,2}/\\d{2,4}"
        };

        for (String pattern : patterns) {
            if (value.matches(pattern)) return true;
        }
        return false;
    }
}
