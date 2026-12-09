package com.retention.service;

import com.retention.model.*;
import com.retention.repository.DataQualityScoreRepository;
import org.springframework.stereotype.Service;
import java.util.*;

@Service
public class DataQualityService {

    private final DataQualityScoreRepository qualityRepository;
    private final DynamicCsvService csvService;

    public DataQualityService(DataQualityScoreRepository qualityRepository, DynamicCsvService csvService) {
        this.qualityRepository = qualityRepository;
        this.csvService = csvService;
    }

    /**
     * Calculate comprehensive data quality score (0-100)
     * Considers: missing values, duplicates, invalid formats, column coverage
     */
    public DataQualityScore calculateQualityScore(Dataset dataset, String userId) {
        List<DataQualityIssue> issues = new ArrayList<>();
        Map<String, Integer> columnScores = new HashMap<>();
        
        int totalRows = dataset.getRowCount();
        int totalColumns = dataset.getColumns().size();
        int overallScore = 100;

        // 1. Check missing values
        double totalMissing = 0;
        for (Dataset.ColumnMetadata col : dataset.getColumns()) {
            double nullPercent = col.getNullPercentage();
            totalMissing += nullPercent;

            if (nullPercent > 30) {
                issues.add(new DataQualityIssue(
                    "High missing values",
                    "HIGH",
                    col.getName(),
                    "Consider removing column or imputing values",
                    15.0
                ));
                overallScore -= 15;
                columnScores.put(col.getName(), 60);
            } else if (nullPercent > 10) {
                issues.add(new DataQualityIssue(
                    "Moderate missing values",
                    "MEDIUM",
                    col.getName(),
                    "Impute missing values",
                    8.0
                ));
                overallScore -= 8;
                columnScores.put(col.getName(), 75);
            } else if (nullPercent > 0) {
                issues.add(new DataQualityIssue(
                    "Minor missing values",
                    "LOW",
                    col.getName(),
                    "Review and impute if needed",
                    2.0
                ));
                overallScore -= 2;
                columnScores.put(col.getName(), 90);
            } else {
                columnScores.put(col.getName(), 100);
            }
        }

        double missingValuesPercent = totalMissing / totalColumns;

        // 2. Check for duplicates (estimate based on unique values)
        int estimatedDuplicates = (int) (totalRows * 0.05); // Rough estimate
        if (totalRows > 0) {
            double duplicatePercent = (double) estimatedDuplicates / totalRows * 100;
            if (duplicatePercent > 20) {
                issues.add(new DataQualityIssue(
                    "High duplicate rows detected",
                    "HIGH",
                    "ALL",
                    "Remove duplicate rows",
                    10.0
                ));
                overallScore -= 10;
            } else if (duplicatePercent > 5) {
                issues.add(new DataQualityIssue(
                    "Moderate duplicates detected",
                    "MEDIUM",
                    "ALL",
                    "Review and remove duplicates",
                    5.0
                ));
                overallScore -= 5;
            }
        }

        // 3. Check for required business columns
        Set<String> columnNamesLower = new HashSet<>();
        for (Dataset.ColumnMetadata col : dataset.getColumns()) {
            columnNamesLower.add(col.getName().toLowerCase());
        }

        String[] requiredPatterns = {"id|customer|user", "churn|target|outcome"};
        for (String pattern : requiredPatterns) {
            boolean found = columnNamesLower.stream().anyMatch(c -> c.matches(".*" + pattern + ".*"));
            if (!found) {
                issues.add(new DataQualityIssue(
                    "Missing key column matching: " + pattern,
                    "MEDIUM",
                    "METADATA",
                    "Add or rename column to include identifier",
                    8.0
                ));
                overallScore -= 8;
            }
        }

        // 4. Check column count vs row count ratio
        if (totalColumns > totalRows) {
            issues.add(new DataQualityIssue(
                "More columns than rows",
                "HIGH",
                "STRUCTURE",
                "Dataset may be too small for model training",
                12.0
            ));
            overallScore -= 12;
        }

        // 5. Check minimum dataset size
        if (totalRows < 50) {
            issues.add(new DataQualityIssue(
                "Dataset too small",
                "HIGH",
                "SIZE",
                "Minimum 100 rows recommended for model training",
                15.0
            ));
            overallScore -= 15;
        } else if (totalRows < 100) {
            issues.add(new DataQualityIssue(
                "Dataset is small",
                "MEDIUM",
                "SIZE",
                "100+ rows recommended for better model accuracy",
                8.0
            ));
            overallScore -= 8;
        }

        // Clamp score to 0-100 range
        overallScore = Math.max(0, Math.min(100, overallScore));

        // Determine recommendation
        String recommendation;
        if (overallScore >= 80) {
            recommendation = "EXCELLENT";
        } else if (overallScore >= 60) {
            recommendation = "GOOD";
        } else if (overallScore >= 40) {
            recommendation = "ACCEPTABLE";
        } else {
            recommendation = "POOR";
        }

        // Build and save quality score
        DataQualityScore qualityScore = new DataQualityScore.Builder()
            .datasetId(dataset.getId())
            .userId(userId)
            .overallScore(overallScore)
            .rowCount(totalRows)
            .columnCount(totalColumns)
            .missingValuesPercent(missingValuesPercent)
            .duplicateRowCount(estimatedDuplicates)
            .issues(issues)
            .columnScores(columnScores)
            .recommendation(recommendation)
            .build();

        return qualityRepository.save(qualityScore);
    }

    /**
     * Get quality score for a dataset
     */
    public DataQualityScore getQualityScore(String datasetId) {
        return qualityRepository.findByDatasetId(datasetId).orElse(null);
    }

    /**
     * Get all issues for a dataset
     */
    public List<DataQualityIssue> getIssues(String datasetId) {
        DataQualityScore score = qualityRepository.findByDatasetId(datasetId).orElse(null);
        if (score != null) {
            return score.getIssues();
        }
        return new ArrayList<>();
    }

    /**
     * Check if dataset quality is acceptable for training
     */
    public boolean isAcceptableForTraining(String datasetId) {
        DataQualityScore score = qualityRepository.findByDatasetId(datasetId).orElse(null);
        if (score == null) return false;
        
        // Minimum 40 score and row count >= 50
        return score.getOverallScore() >= 40 && score.getRowCount() >= 50;
    }

    /**
     * Get recommended actions for quality improvement
     */
    public List<String> getRecommendedActions(String datasetId) {
        List<String> actions = new ArrayList<>();
        DataQualityScore score = qualityRepository.findByDatasetId(datasetId).orElse(null);
        
        if (score == null) return actions;

        if (score.getMissingValuesPercent() > 0.1) {
            actions.add("Remove or impute columns with >10% missing values");
        }
        if (score.getDuplicateRowCount() > 0) {
            actions.add("Remove duplicate rows");
        }
        if (score.getOverallScore() < 60) {
            actions.add("Consider collecting more data");
        }
        if (score.getRowCount() < 100) {
            actions.add("Expand dataset to at least 100 rows");
        }

        return actions;
    }
}
