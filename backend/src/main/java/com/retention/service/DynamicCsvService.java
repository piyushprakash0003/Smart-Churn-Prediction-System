package com.retention.service;

import com.retention.model.Dataset;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.util.*;

@Service
public class DynamicCsvService {

    private final SmartDataDetectionService dataDetectionService;

    public DynamicCsvService(SmartDataDetectionService dataDetectionService) {
        this.dataDetectionService = dataDetectionService;
    }

    /**
     * Process CSV file and extract metadata
     */
    public Dataset processCSV(MultipartFile file, String userId) throws Exception {
        Dataset dataset = new Dataset();
        dataset.setFileName(file.getOriginalFilename());
        dataset.setFileSize(file.getSize());
        dataset.setUserId(userId);
        dataset.setStatus("ANALYZING");

        // Read CSV and process
        BufferedReader reader = new BufferedReader(new InputStreamReader(file.getInputStream()));
        String headerLine = reader.readLine();

        if (headerLine == null) {
            throw new RuntimeException("CSV file is empty");
        }

        // Parse header and detect columns
        String[] headers = parseCSVLine(headerLine);
        List<Dataset.ColumnMetadata> columns = new ArrayList<>();
        List<String> sampleData = new ArrayList<>();

        // Collect sample rows for type detection
        List<String[]> rows = new ArrayList<>();
        String line;
        int rowCount = 0;
        while ((line = reader.readLine()) != null && rowCount < 100) {
            rows.add(parseCSVLine(line));
            rowCount++;
        }

        // Count total records (approximate)
        dataset.setTotalRecords(rowCount);

        // Detect column types
        for (String header : headers) {
            Dataset.ColumnMetadata col = new Dataset.ColumnMetadata();
            col.setName(header.trim());

            // Get column index
            int colIndex = -1;
            for (int i = 0; i < headers.length; i++) {
                if (headers[i].trim().equals(header.trim())) {
                    colIndex = i;
                    break;
                }
            }

            if (colIndex >= 0) {
                // Extract sample values for this column
                List<String> sampleValues = new ArrayList<>();
                Set<String> uniqueValues = new HashSet<>();
                int nullCount = 0;

                for (String[] row : rows) {
                    if (colIndex < row.length) {
                        String value = row[colIndex].trim();
                        if (value.isEmpty()) {
                            nullCount++;
                        } else {
                            sampleValues.add(value);
                            uniqueValues.add(value);
                            if (sampleValues.size() <= 10) col.getSampleValues().add(value);
                        }
                    }
                }

                // Detect type
                String type = dataDetectionService.detectColumnType(header, sampleValues);
                col.setType(type);
                col.setUniqueValues(uniqueValues.size());
                col.setNullPercentage((double) nullCount / rows.size());

                // Get min/max for numeric
                if ("NUMERIC".equals(type)) {
                    try {
                        double minVal = sampleValues.stream()
                            .mapToDouble(Double::parseDouble)
                            .min()
                            .orElse(0);
                        double maxVal = sampleValues.stream()
                            .mapToDouble(Double::parseDouble)
                            .max()
                            .orElse(0);
                        col.setMinValue(minVal);
                        col.setMaxValue(maxVal);
                    } catch (Exception e) {
                        // Skip if parsing fails
                    }
                }
            }

            columns.add(col);
        }

        dataset.setColumns(columns);

        // Detect domain
        String domain = dataDetectionService.detectDomain(dataset);
        dataset.setDomain(domain);

        // Detect churn column
        String churnColumn = dataDetectionService.detectChurnColumn(dataset);
        dataset.setChurnColumn(churnColumn);

        // Identify key features
        List<String> keyFeatures = dataDetectionService.identifyKeyFeatures(dataset, churnColumn);
        dataset.setFeatureColumns(keyFeatures);

        // Suggest missing columns
        List<String> suggestions = dataDetectionService.suggestMissingColumns(dataset, domain);
        dataset.setSuggestedMissingColumns(suggestions);

        dataset.setStatus("READY");
        reader.close();

        return dataset;
    }

    /**
     * Parse CSV line handling quoted fields
     */
    private String[] parseCSVLine(String line) {
        List<String> fields = new ArrayList<>();
        StringBuilder field = new StringBuilder();
        boolean inQuotes = false;

        for (int i = 0; i < line.length(); i++) {
            char c = line.charAt(i);

            if (c == '"') {
                inQuotes = !inQuotes;
            } else if (c == ',' && !inQuotes) {
                fields.add(field.toString());
                field = new StringBuilder();
            } else {
                field.append(c);
            }
        }

        fields.add(field.toString());
        return fields.toArray(new String[0]);
    }
}
