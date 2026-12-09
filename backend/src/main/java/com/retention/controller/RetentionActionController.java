package com.retention.controller;

import com.retention.model.RetentionAction;
import com.retention.repository.UserRepository;
import com.retention.service.RetentionActionService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/retention-actions")
public class RetentionActionController {

    private final RetentionActionService retentionActionService;
    private final UserRepository userRepository;

    public RetentionActionController(RetentionActionService retentionActionService, UserRepository userRepository) {
        this.retentionActionService = retentionActionService;
        this.userRepository = userRepository;
    }

    /**
     * Execute Step 1: Send Offer
     */
    @PostMapping("/step1-offer")
    public ResponseEntity<RetentionAction> executeStep1Offer(
            @RequestBody Step1OfferRequest request,
            @AuthenticationPrincipal UserDetails user) {
        String tenantId = getTenantId(user);
        RetentionAction action = retentionActionService.executeStep1Offer(
                tenantId, request.getCustomerId(), request.getChurnRiskScore());
        return ResponseEntity.ok(action);
    }

    /**
     * Execute Step 2: Follow-up Message
     */
    @PostMapping("/step2-followup")
    public ResponseEntity<RetentionAction> executeStep2FollowUp(
            @RequestBody Step2FollowUpRequest request,
            @AuthenticationPrincipal UserDetails user) {
        String tenantId = getTenantId(user);
        RetentionAction action = retentionActionService.executeStep2FollowUp(tenantId, request.getCustomerId());
        return ResponseEntity.ok(action);
    }

    /**
     * Execute Step 3: Escalation
     */
    @PostMapping("/step3-escalation")
    public ResponseEntity<RetentionAction> executeStep3Escalation(
            @RequestBody Step3EscalationRequest request,
            @AuthenticationPrincipal UserDetails user) {
        String tenantId = getTenantId(user);
        RetentionAction action = retentionActionService.executeStep3Escalation(tenantId, request.getCustomerId());
        return ResponseEntity.ok(action);
    }

    /**
     * Execute Step 4: Mark as Lost
     */
    @PostMapping("/step4-mark-lost")
    public ResponseEntity<RetentionAction> executeStep4MarkAsLost(
            @RequestBody Step4MarkLostRequest request,
            @AuthenticationPrincipal UserDetails user) {
        String tenantId = getTenantId(user);
        RetentionAction action = retentionActionService.executeStep4MarkAsLost(
                tenantId, request.getCustomerId(), request.getReason());
        return ResponseEntity.ok(action);
    }

    /**
     * Record customer response to action
     */
    @PutMapping("/{actionId}/response")
    public ResponseEntity<RetentionAction> recordResponse(
            @PathVariable String actionId,
            @RequestBody ResponseRequest request) {
        RetentionAction action = retentionActionService.recordResponse(
                actionId, request.getResponseText(), request.isSuccessful());
        return ResponseEntity.ok(action);
    }

    /**
     * Get all actions for a customer
     */
    @GetMapping("/customer/{customerId}")
    public ResponseEntity<List<RetentionAction>> getCustomerActions(
            @PathVariable String customerId,
            @AuthenticationPrincipal UserDetails user) {
        String tenantId = getTenantId(user);
        return ResponseEntity.ok(retentionActionService.getCustomerRetentionActions(tenantId, customerId));
    }

    /**
     * Get all pending actions
     */
    @GetMapping("/pending")
    public ResponseEntity<List<RetentionAction>> getPendingActions(
            @AuthenticationPrincipal UserDetails user) {
        String tenantId = getTenantId(user);
        return ResponseEntity.ok(retentionActionService.getPendingActions(tenantId));
    }

    /**
     * Get actions at a specific step
     */
    @GetMapping("/step/{step}")
    public ResponseEntity<List<RetentionAction>> getActionsByStep(
            @PathVariable int step,
            @AuthenticationPrincipal UserDetails user) {
        String tenantId = getTenantId(user);
        return ResponseEntity.ok(retentionActionService.getActionsByStep(tenantId, step));
    }

    /**
     * Get retention effectiveness metrics
     */
    @GetMapping("/metrics")
    public ResponseEntity<Map<String, Object>> getMetrics(
            @AuthenticationPrincipal UserDetails user) {
        String tenantId = getTenantId(user);
        return ResponseEntity.ok(retentionActionService.getRetentionMetrics(tenantId));
    }

    // Request DTOs
    public static class Step1OfferRequest {
        private String customerId;
        private double churnRiskScore;

        public String getCustomerId() { return customerId; }
        public void setCustomerId(String customerId) { this.customerId = customerId; }
        public double getChurnRiskScore() { return churnRiskScore; }
        public void setChurnRiskScore(double churnRiskScore) { this.churnRiskScore = churnRiskScore; }
    }

    public static class Step2FollowUpRequest {
        private String customerId;

        public String getCustomerId() { return customerId; }
        public void setCustomerId(String customerId) { this.customerId = customerId; }
    }

    public static class Step3EscalationRequest {
        private String customerId;

        public String getCustomerId() { return customerId; }
        public void setCustomerId(String customerId) { this.customerId = customerId; }
    }

    public static class Step4MarkLostRequest {
        private String customerId;
        private String reason;

        public String getCustomerId() { return customerId; }
        public void setCustomerId(String customerId) { this.customerId = customerId; }
        public String getReason() { return reason; }
        public void setReason(String reason) { this.reason = reason; }
    }

    public static class ResponseRequest {
        private String responseText;
        private boolean successful;

        public String getResponseText() { return responseText; }
        public void setResponseText(String responseText) { this.responseText = responseText; }
        public boolean isSuccessful() { return successful; }
        public void setSuccessful(boolean successful) { this.successful = successful; }
    }

    private String getTenantId(UserDetails user) {
        return userRepository.findByEmail(user.getUsername())
                .map(found -> found.getId())
                .orElse("default");
    }
}
