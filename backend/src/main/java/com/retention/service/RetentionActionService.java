package com.retention.service;

import com.retention.model.Customer;
import com.retention.model.RetentionAction;
import com.retention.repository.RetentionActionRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.*;

@Service
public class RetentionActionService {

    private final RetentionActionRepository retentionActionRepository;
    private final NotificationService notificationService;
    private final CustomerService customerService;

    public RetentionActionService(RetentionActionRepository retentionActionRepository, 
                                 NotificationService notificationService,
                                 CustomerService customerService) {
        this.retentionActionRepository = retentionActionRepository;
        this.notificationService = notificationService;
        this.customerService = customerService;
    }

    /**
     * Execute Step 1: Send Offer
     * Triggered when customer churn risk is detected
     */
    public RetentionAction executeStep1Offer(String tenantId, String customerId, double churnRiskScore) {
        String offerId = UUID.randomUUID().toString();
        double discountValue = calculateDiscount(churnRiskScore);
        String discountType = "PERCENTAGE";

        RetentionAction action = RetentionAction.builder()
                .tenantId(tenantId)
                .customerId(customerId)
                .actionType("OFFER")
                .step(1)
                .status("IN_PROGRESS")
                .churnRiskScore(churnRiskScore)
                .offerId(offerId)
                .discountType(discountType)
                .discountValue(discountValue)
                .actionDate(LocalDateTime.now())
                .notes("Step 1: Initial offer sent based on risk score")
                .build();

        action = retentionActionRepository.save(action);

        // Send offer notification
        notificationService.sendOfferNotification(tenantId, customerId, discountType, discountValue);

        return action;
    }

    /**
     * Execute Step 2: Follow-up Message
     * Triggered after a delay if customer hasn't responded to Step 1
     */
    public RetentionAction executeStep2FollowUp(String tenantId, String customerId) {
        // Check if there's already a Step 1 action
        List<RetentionAction> previousActions = retentionActionRepository.findByTenantIdAndCustomerIdOrderByCreatedAtDesc(tenantId, customerId);
        RetentionAction step1 = previousActions.stream().filter(a -> a.getStep() == 1).findFirst().orElse(null);

        if (step1 == null) {
            throw new IllegalStateException("No Step 1 action found");
        }

        RetentionAction action = RetentionAction.builder()
                .tenantId(tenantId)
                .customerId(customerId)
                .actionType("FOLLOW_UP_MESSAGE")
                .step(2)
                .status("IN_PROGRESS")
                .churnRiskScore(step1.getChurnRiskScore())
                .actionDate(LocalDateTime.now())
                .notes("Step 2: Follow-up message sent - reminder about offer")
                .build();

        action = retentionActionRepository.save(action);

        // Send follow-up notification
        notificationService.sendFollowUpNotification(tenantId, customerId, step1.getActionType());

        return action;
    }

    /**
     * Execute Step 3: Escalation
     * Triggered if customer still hasn't responded
     */
    public RetentionAction executeStep3Escalation(String tenantId, String customerId) {
        RetentionAction action = RetentionAction.builder()
                .tenantId(tenantId)
                .customerId(customerId)
                .actionType("ESCALATION")
                .step(3)
                .status("IN_PROGRESS")
                .actionDate(LocalDateTime.now())
                .notes("Step 3: Escalated to manual contact - support team to reach out")
                .build();

        action = retentionActionRepository.save(action);

        // Send escalation notification
        notificationService.sendEscalationNotification(tenantId, customerId);

        return action;
    }

    /**
     * Execute Step 4: Mark as Lost
     * Final step if all retention efforts failed
     */
    public RetentionAction executeStep4MarkAsLost(String tenantId, String customerId, String reason) {
        RetentionAction action = RetentionAction.builder()
                .tenantId(tenantId)
                .customerId(customerId)
                .actionType("MANUAL_CONTACT")
                .step(4)
                .status("COMPLETED")
                .outcome("UNSUCCESSFUL")
                .completedAt(LocalDateTime.now())
                .actionDate(LocalDateTime.now())
                .notes("Step 4: Customer marked as likely lost - " + reason)
                .build();

        return retentionActionRepository.save(action);
    }

    /**
     * Record customer response to retention action
     */
    public RetentionAction recordResponse(String actionId, String responseText, boolean successful) {
        Optional<RetentionAction> actionOpt = retentionActionRepository.findById(actionId);
        if (actionOpt.isEmpty()) {
            throw new IllegalArgumentException("Action not found");
        }

        RetentionAction action = actionOpt.get();
        action.setCustomerResponded(true);
        action.setResponseDate(LocalDateTime.now());
        action.setResponseText(responseText);
        action.setOutcome(successful ? "SUCCESSFUL" : "UNSUCCESSFUL");
        action.setStatus("COMPLETED");
        action.setCompletedAt(LocalDateTime.now());

        return retentionActionRepository.save(action);
    }

    /**
     * Get all retention actions for a customer
     */
    public List<RetentionAction> getCustomerRetentionActions(String tenantId, String customerId) {
        return retentionActionRepository.findByTenantIdAndCustomerIdOrderByCreatedAtDesc(tenantId, customerId);
    }

    /**
     * Get all pending actions for a tenant
     */
    public List<RetentionAction> getPendingActions(String tenantId) {
        return retentionActionRepository.findByTenantIdAndStatusOrderByActionDateAsc(tenantId, "IN_PROGRESS");
    }

    /**
     * Get actions at a specific step
     */
    public List<RetentionAction> getActionsByStep(String tenantId, int step) {
        return retentionActionRepository.findByTenantIdAndStepOrderByActionDateDesc(tenantId, step);
    }

    /**
     * Get retention effectiveness metrics
     */
    public Map<String, Object> getRetentionMetrics(String tenantId) {
        Map<String, Object> metrics = new HashMap<>();
        
        List<RetentionAction> allActions = retentionActionRepository.findByTenantIdOrderByCreatedAtDesc(tenantId);
        long successfulCount = retentionActionRepository.countByTenantIdAndOutcome(tenantId, "SUCCESSFUL");
        long unsuccessfulCount = retentionActionRepository.countByTenantIdAndOutcome(tenantId, "UNSUCCESSFUL");

        metrics.put("totalActionsExecuted", allActions.size());
        metrics.put("successfulRetentions", successfulCount);
        metrics.put("failedRetentions", unsuccessfulCount);
        
        if (allActions.size() > 0) {
            double successRate = (double) successfulCount / allActions.size() * 100;
            metrics.put("retentionSuccessRate", Math.round(successRate * 100.0) / 100.0);
        }

        // By step analysis
        long step1Count = retentionActionRepository.findByTenantIdAndStepOrderByActionDateDesc(tenantId, 1).size();
        long step2Count = retentionActionRepository.findByTenantIdAndStepOrderByActionDateDesc(tenantId, 2).size();
        long step3Count = retentionActionRepository.findByTenantIdAndStepOrderByActionDateDesc(tenantId, 3).size();
        long step4Count = retentionActionRepository.findByTenantIdAndStepOrderByActionDateDesc(tenantId, 4).size();

        metrics.put("step1Count", step1Count);
        metrics.put("step2Count", step2Count);
        metrics.put("step3Count", step3Count);
        metrics.put("step4Count", step4Count);

        return metrics;
    }

    /**
     * Calculate discount based on churn risk score
     * Higher risk = higher discount
     */
    private double calculateDiscount(double churnRiskScore) {
        // Risk score is 0-100
        if (churnRiskScore >= 80) return 25.0; // Very high risk
        if (churnRiskScore >= 60) return 20.0; // High risk
        if (churnRiskScore >= 40) return 15.0; // Medium risk
        return 10.0; // Low risk
    }
}
