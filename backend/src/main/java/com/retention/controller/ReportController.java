package com.retention.controller;

import com.retention.model.Customer;
import com.retention.model.Report;
import com.retention.repository.CustomerRepository;
import com.retention.repository.ReportRepository;
import com.retention.repository.UserRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/reports")
public class ReportController {

    private final ReportRepository reportRepository;
    private final CustomerRepository customerRepository;
    private final UserRepository userRepository;

    public ReportController(
            ReportRepository reportRepository,
            CustomerRepository customerRepository,
            UserRepository userRepository) {
        this.reportRepository = reportRepository;
        this.customerRepository = customerRepository;
        this.userRepository = userRepository;
    }

    private String getTenantId(UserDetails user) {
        return userRepository.findByEmail(user.getUsername())
                .map(u -> u.getId())
                .orElse("default");
    }

    @GetMapping
    public ResponseEntity<List<Report>> getReports(@AuthenticationPrincipal UserDetails user) {
        return ResponseEntity.ok(reportRepository.findByTenantIdOrderByGeneratedAtDesc(getTenantId(user)));
    }

    @PostMapping("/generate")
    public ResponseEntity<Report> generateReport(
            @RequestParam String title,
            @RequestParam String type, // PDF, EXCEL, CSV
            @AuthenticationPrincipal UserDetails user) {
        
        String tenantId = getTenantId(user);
        List<Customer> all = customerRepository.findByTenantId(tenantId);
        
        long total = all.size();
        long churned = all.stream().filter(c -> "CHURNED".equals(c.getStatus())).count();
        long highRisk = all.stream().filter(c -> "HIGH".equals(c.getRiskLevel())).count();
        double totalRevenue = all.stream().mapToDouble(Customer::getMonthlyCharges).sum();
        double revenueAtRisk = all.stream().filter(c -> "HIGH".equals(c.getRiskLevel())).mapToDouble(Customer::getMonthlyCharges).sum();
        double avgRisk = all.stream().mapToDouble(Customer::getChurnProbability).average().orElse(0);

        String statsSummary = String.format(
            "{\"totalCustomers\":%d,\"churnedCustomers\":%d,\"highRiskCustomers\":%d,\"totalRevenue\":%.2f,\"revenueAtRisk\":%.2f,\"averageChurnRisk\":%.2f}",
            total, churned, highRisk, totalRevenue, revenueAtRisk, avgRisk
        );

        String fileUrl = "/api/export/" + (type.equalsIgnoreCase("pdf") ? "churn-report/pdf" : "high-risk-customers/" + type.toLowerCase());

        Report report = Report.builder()
                .title(title)
                .type(type.toUpperCase())
                .generatedBy(user.getUsername())
                .fileUrl(fileUrl)
                .statsSummary(statsSummary)
                .tenantId(tenantId)
                .generatedAt(LocalDateTime.now())
                .build();

        return ResponseEntity.ok(reportRepository.save(report));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, String>> deleteReport(
            @PathVariable String id,
            @AuthenticationPrincipal UserDetails user) {
        String tenantId = getTenantId(user);
        reportRepository.findById(id)
                .filter(r -> tenantId.equals(r.getTenantId()))
                .ifPresent(reportRepository::delete);
        return ResponseEntity.ok(Map.of("message", "Report deleted successfully"));
    }
}
