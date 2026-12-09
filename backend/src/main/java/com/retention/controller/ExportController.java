package com.retention.controller;

import com.retention.repository.UserRepository;
import com.retention.service.ExportService;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;

@RestController
@RequestMapping("/api/export")
public class ExportController {

    private final ExportService exportService;
    private final UserRepository userRepository;

    public ExportController(ExportService exportService, UserRepository userRepository) {
        this.exportService = exportService;
        this.userRepository = userRepository;
    }

    /**
     * Export high-risk customers to CSV
     */
    @GetMapping("/high-risk-customers/csv")
    public ResponseEntity<byte[]> exportHighRiskCustomersCSV(
            @AuthenticationPrincipal UserDetails user) throws Exception {
        String tenantId = getTenantId(user);
        byte[] csvData = exportService.exportHighRiskCustomersToCSV(tenantId);
        
        String filename = "high-risk-customers-" + LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyy-MM-dd-HHmmss")) + ".csv";
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + filename + "\"")
                .contentType(MediaType.valueOf("text/csv"))
                .body(csvData);
    }

    /**
     * Export high-risk customers to JSON
     */
    @GetMapping("/high-risk-customers/json")
    public ResponseEntity<String> exportHighRiskCustomersJSON(
            @AuthenticationPrincipal UserDetails user) throws Exception {
        String tenantId = getTenantId(user);
        String jsonData = exportService.exportHighRiskCustomersToJSON(tenantId);
        return ResponseEntity.ok()
                .contentType(MediaType.APPLICATION_JSON)
                .body(jsonData);
    }

    /**
     * Export churn report to CSV
     */
    @GetMapping("/churn-report/csv")
    public ResponseEntity<byte[]> exportChurnReportCSV(
            @AuthenticationPrincipal UserDetails user) throws Exception {
        String tenantId = getTenantId(user);
        byte[] csvData = exportService.exportChurnReportToCSV(tenantId);
        
        String filename = "churn-report-" + LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyy-MM-dd-HHmmss")) + ".csv";
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + filename + "\"")
                .contentType(MediaType.valueOf("text/csv"))
                .body(csvData);
    }

    /**
     * Export retention actions to CSV
     */
    @GetMapping("/retention-actions/csv")
    public ResponseEntity<byte[]> exportRetentionActionsCSV(
            @AuthenticationPrincipal UserDetails user) throws Exception {
        String tenantId = getTenantId(user);
        byte[] csvData = exportService.exportRetentionActionsToCSV(tenantId);
        
        String filename = "retention-actions-" + LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyy-MM-dd-HHmmss")) + ".csv";
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + filename + "\"")
                .contentType(MediaType.valueOf("text/csv"))
                .body(csvData);
    }

    /**
     * Export prediction history for a specific customer
     */
    @GetMapping("/customer/{customerId}/prediction-history/csv")
    public ResponseEntity<byte[]> exportCustomerPredictionHistoryCSV(
            @PathVariable String customerId,
            @AuthenticationPrincipal UserDetails user) throws Exception {
        String tenantId = getTenantId(user);
        byte[] csvData = exportService.exportCustomerPredictionHistory(tenantId, customerId);
        
        String filename = "prediction-history-" + customerId + "-" + 
                LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyy-MM-dd-HHmmss")) + ".csv";
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + filename + "\"")
                .contentType(MediaType.valueOf("text/csv"))
                .body(csvData);
    }

    private String getTenantId(UserDetails user) {
        return userRepository.findByEmail(user.getUsername())
                .map(found -> found.getId())
                .orElse("default");
    }
}
