package com.retention.controller;

import com.retention.service.DomainDetectionService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/domain-detection")
public class DomainDetectionController {

    private final DomainDetectionService domainDetectionService;

    public DomainDetectionController(DomainDetectionService domainDetectionService) {
        this.domainDetectionService = domainDetectionService;
    }

    /**
     * Detect domain type based on column names
     */
    @PostMapping("/detect")
    public ResponseEntity<Map<String, Object>> detectDomain(
            @RequestBody DomainDetectionRequest request) {
        String detectedDomain = domainDetectionService.detectDomain(request.getColumnNames());
        Map<String, Object> response = Map.of(
                "detectedDomain", detectedDomain,
                "metrics", domainDetectionService.getDomainMetrics(detectedDomain)
        );
        return ResponseEntity.ok(response);
    }

    /**
     * Get domain-specific metrics
     */
    @GetMapping("/metrics/{domain}")
    public ResponseEntity<Map<String, Object>> getDomainMetrics(
            @PathVariable String domain) {
        return ResponseEntity.ok(domainDetectionService.getDomainMetrics(domain));
    }

    /**
     * Get domain-specific UI configuration
     */
    @GetMapping("/ui-config/{domain}")
    public ResponseEntity<Map<String, Object>> getDomainUIConfig(
            @PathVariable String domain) {
        return ResponseEntity.ok(domainDetectionService.getDomainUIConfig(domain));
    }

    /**
     * Get suggestions for missing columns
     */
    @PostMapping("/suggest-missing-columns")
    public ResponseEntity<Map<String, Object>> suggestMissingColumns(
            @RequestBody SuggestMissingColumnsRequest request) {
        List<String> suggestions = domainDetectionService.suggestMissingColumns(
                request.getDomain(),
                request.getExistingColumns()
        );
        return ResponseEntity.ok(Map.of(
                "domain", request.getDomain(),
                "missingColumns", suggestions,
                "columnCount", request.getExistingColumns().size(),
                "missingCount", suggestions.size()
        ));
    }

    /**
     * Get all supported domains and their characteristics
     */
    @GetMapping("/supported-domains")
    public ResponseEntity<Map<String, Map<String, Object>>> getSupportedDomains() {
        Map<String, Map<String, Object>> domains = Map.ofEntries(
                Map.entry("TELECOM", domainDetectionService.getDomainUIConfig("TELECOM")),
                Map.entry("BANKING", domainDetectionService.getDomainUIConfig("BANKING")),
                Map.entry("ECOMMERCE", domainDetectionService.getDomainUIConfig("ECOMMERCE")),
                Map.entry("SAAS", domainDetectionService.getDomainUIConfig("SAAS")),
                Map.entry("INSURANCE", domainDetectionService.getDomainUIConfig("INSURANCE"))
        );
        return ResponseEntity.ok(domains);
    }

    // Request DTOs
    
    public static class DomainDetectionRequest {
        private List<String> columnNames;

        public List<String> getColumnNames() { return columnNames; }
        public void setColumnNames(List<String> columnNames) { this.columnNames = columnNames; }
    }

    public static class SuggestMissingColumnsRequest {
        private String domain;
        private List<String> existingColumns;

        public String getDomain() { return domain; }
        public void setDomain(String domain) { this.domain = domain; }
        public List<String> getExistingColumns() { return existingColumns; }
        public void setExistingColumns(List<String> existingColumns) { this.existingColumns = existingColumns; }
    }
}
