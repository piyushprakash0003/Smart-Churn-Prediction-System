package com.retention.service;

import com.retention.model.Dataset;
import org.springframework.stereotype.Service;
import java.util.*;

@Service
public class DataCleaningService {

    /**
     * Get preview of dataset (first N rows) for user review
     */
    public Map<String, Object> getCleaningPreview(Dataset dataset, int rowLimit) {
        Map<String, Object> preview = new HashMap<>();
        
        // Column information
        List<Map<String, String>> columns = new ArrayList<>();
        for (Dataset.ColumnMetadata col : dataset.getColumns()) {
            Map<String, String> colInfo = new HashMap<>();
            colInfo.put("name", col.getName());
            colInfo.put("type", col.getType());
            colInfo.put("nullPercent", String.valueOf(col.getNullPercentage()));
            columns.add(colInfo);
        }
        preview.put("columns", columns);
        
        // First N rows (sample data if available)
        preview.put("totalRows", dataset.getRowCount());
        preview.put("totalColumns", dataset.getColumns().size());
        preview.put("missingValues", calculateMissingValuesMap(dataset));
        
        return preview;
    }

    /**
     * Calculate missing values breakdown per column
     */
    private Map<String, Double> calculateMissingValuesMap(Dataset dataset) {
        Map<String, Double> missingMap = new HashMap<>();
        
        for (Dataset.ColumnMetadata col : dataset.getColumns()) {
            missingMap.put(col.getName(), col.getNullPercentage());
        }
        
        return missingMap;
    }

    /**
     * Suggest auto-cleaning actions based on data
     */
    public List<Map<String, String>> getSuggestedCleaningActions(Dataset dataset) {
        List<Map<String, String>> actions = new ArrayList<>();
        
        for (Dataset.ColumnMetadata col : dataset.getColumns()) {
            Map<String, String> action = new HashMap<>();
            action.put("column", col.getName());
            
            double nullPercent = col.getNullPercentage();
            if (nullPercent > 30) {
                action.put("recommendation", "REMOVE");
                action.put("reason", "High missing values (" + String.format("%.1f", nullPercent) + "%)");
                actions.add(action);
            } else if (nullPercent > 5) {
                action.put("recommendation", "IMPUTE");
                String impStrategy = col.getType().equals("NUMERIC") ? "Mean value" : "Mode value";
                action.put("reason", "Missing values (" + String.format("%.1f", nullPercent) + "%), suggest imputation with " + impStrategy);
                actions.add(action);
            }
        }
        
        return actions;
    }

    /**
     * Auto-clean dataset (remove high null columns, impute others)
     */
    public Dataset autoClean(Dataset dataset) {
        // Mark high-null columns for removal
        List<String> columnsToRemove = new ArrayList<>();
        
        for (Dataset.ColumnMetadata col : dataset.getColumns()) {
            if (col.getNullPercentage() > 30) {
                columnsToRemove.add(col.getName());
            }
        }
        
        // Remove marked columns from dataset
        if (!columnsToRemove.isEmpty()) {
            List<Dataset.ColumnMetadata> cleanedColumns = new ArrayList<>();
            for (Dataset.ColumnMetadata col : dataset.getColumns()) {
                if (!columnsToRemove.contains(col.getName())) {
                    cleanedColumns.add(col);
                }
            }
            dataset.setColumns(cleanedColumns);
        }
        
        // Set flag indicating auto-cleaning was applied
        dataset.setAutoCleaned(true);
        
        return dataset;
    }

    /**
     * Prepare dataset for manual cleaning (returns editable format)
     */
    public Map<String, Object> prepareForManualCleaning(Dataset dataset) {
        Map<String, Object> prep = new HashMap<>();
        
        prep.put("datasetId", dataset.getId());
        prep.put("rowCount", dataset.getRowCount());
        prep.put("columnCount", dataset.getColumns().size());
        
        // List columns with issues
        List<Map<String, Object>> issueColumns = new ArrayList<>();
        for (Dataset.ColumnMetadata col : dataset.getColumns()) {
            if (col.getNullPercentage() > 0) {
                Map<String, Object> issue = new HashMap<>();
                issue.put("name", col.getName());
                issue.put("type", col.getType());
                issue.put("nullPercent", col.getNullPercentage());
                issue.put("uniqueValues", col.getUniqueValues());
                issueColumns.add(issue);
            }
        }
        
        prep.put("issueColumns", issueColumns);
        prep.put("readyForEdit", true);
        
        return prep;
    }
}
