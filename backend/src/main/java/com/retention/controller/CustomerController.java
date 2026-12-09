package com.retention.controller;

import com.retention.dto.CustomerDto;
import com.retention.model.Alert;
import com.retention.repository.UserRepository;
import com.retention.service.AlertService;
import com.retention.service.CustomerService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
public class CustomerController {

    private final CustomerService customerService;
    private final AlertService alertService;
    private final UserRepository userRepository;

    public CustomerController(CustomerService customerService, AlertService alertService, UserRepository userRepository) {
        this.customerService = customerService;
        this.alertService = alertService;
        this.userRepository = userRepository;
    }

    private String getTenantId(UserDetails user) {
        return userRepository.findByEmail(user.getUsername())
                .map(u -> u.getId())
                .orElse("default");
    }

    @GetMapping("/dashboard/stats")
    public ResponseEntity<CustomerDto.DashboardStats> getDashboardStats(@AuthenticationPrincipal UserDetails user) {
        return ResponseEntity.ok(customerService.getDashboardStats(getTenantId(user)));
    }

    @PostMapping("/customers")
    public ResponseEntity<CustomerDto.Response> createCustomer(
            @Valid @RequestBody CustomerDto.CreateRequest request,
            @AuthenticationPrincipal UserDetails user) {
        return ResponseEntity.ok(customerService.createAndPredict(request, getTenantId(user)));
    }

    @GetMapping("/customers")
    public ResponseEntity<List<CustomerDto.Response>> getAllCustomers(@AuthenticationPrincipal UserDetails user) {
        return ResponseEntity.ok(customerService.getAllCustomers(getTenantId(user)));
    }

    @GetMapping("/customers/{id}")
    public ResponseEntity<CustomerDto.Response> getCustomer(@PathVariable String id, @AuthenticationPrincipal UserDetails user) {
        return ResponseEntity.ok(customerService.getCustomer(id, getTenantId(user)));
    }

    @PutMapping("/customers/{id}")
    public ResponseEntity<CustomerDto.Response> updateCustomer(
            @PathVariable String id,
            @Valid @RequestBody CustomerDto.CreateRequest request,
            @AuthenticationPrincipal UserDetails user) {
        return ResponseEntity.ok(customerService.updateCustomer(id, request, getTenantId(user)));
    }

    @PatchMapping("/customers/{id}")
    public ResponseEntity<CustomerDto.Response> updateCustomerStatus(
            @PathVariable String id,
            @RequestBody CustomerDto.UpdateStatusRequest request,
            @AuthenticationPrincipal UserDetails user) {
        return ResponseEntity.ok(customerService.updateStatus(id, getTenantId(user), request.getStatus()));
    }

    @PostMapping("/customers/bulk-import")
    public ResponseEntity<List<CustomerDto.Response>> bulkImportCustomers(
            @RequestBody CustomerDto.BulkImportRequest request,
            @AuthenticationPrincipal UserDetails user) {
        return ResponseEntity.ok(customerService.bulkImportHighRisk(request, getTenantId(user)));
    }

    @DeleteMapping("/customers/{id}")
    public ResponseEntity<Map<String, String>> deleteCustomer(@PathVariable String id, @AuthenticationPrincipal UserDetails user) {
        customerService.deleteCustomer(id, getTenantId(user));
        return ResponseEntity.ok(Map.of("message", "Customer deleted successfully"));
    }

    @GetMapping("/alerts")
    public ResponseEntity<List<Alert>> getAlerts(@AuthenticationPrincipal UserDetails user) {
        return ResponseEntity.ok(alertService.getAlerts(getTenantId(user)));
    }

    @GetMapping("/alerts/unread")
    public ResponseEntity<List<Alert>> getUnreadAlerts(@AuthenticationPrincipal UserDetails user) {
        return ResponseEntity.ok(alertService.getUnreadAlertsPreview(getTenantId(user)));
    }

    @PutMapping("/alerts/mark-all-read")
    public ResponseEntity<Map<String, String>> markAllRead(@AuthenticationPrincipal UserDetails user) {
        alertService.markAllRead(getTenantId(user));
        return ResponseEntity.ok(Map.of("message", "All alerts marked as read"));
    }

    @PutMapping("/alerts/{id}/read")
    public ResponseEntity<Map<String, String>> markRead(@PathVariable String id) {
        alertService.markRead(id);
        return ResponseEntity.ok(Map.of("message", "Alert marked as read"));
    }

    @DeleteMapping("/alerts/{id}")
    public ResponseEntity<Map<String, String>> deleteAlert(@PathVariable String id) {
        alertService.deleteAlert(id);
        return ResponseEntity.ok(Map.of("message", "Alert dismissed"));
    }

    @GetMapping("/analytics/advanced")
    public ResponseEntity<CustomerDto.AdvancedAnalyticsResponse> getAdvancedAnalytics(
            @RequestParam(required = false) String startDate,
            @RequestParam(required = false) String endDate,
            @AuthenticationPrincipal UserDetails user) {
        return ResponseEntity.ok(customerService.getAdvancedAnalytics(
                getTenantId(user),
                startDate != null && !startDate.isBlank() ? java.time.LocalDate.parse(startDate) : null,
                endDate != null && !endDate.isBlank() ? java.time.LocalDate.parse(endDate) : null
        ));
    }
}
