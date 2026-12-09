package com.retention.service;

import com.retention.model.*;
import com.retention.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class CommunicationService {

    private final CommunicationLogRepository logRepository;
    private final CustomerResponseRepository responseRepository;
    private final CustomerRepository customerRepository;
    private final HighRiskCustomerRepository highRiskRepository;
    private final AlertService alertService;

    public CommunicationService(
            CommunicationLogRepository logRepository,
            CustomerResponseRepository responseRepository,
            CustomerRepository customerRepository,
            HighRiskCustomerRepository highRiskRepository,
            AlertService alertService) {
        this.logRepository = logRepository;
        this.responseRepository = responseRepository;
        this.customerRepository = customerRepository;
        this.highRiskRepository = highRiskRepository;
        this.alertService = alertService;
    }

    /**
     * Send email or SMS with dynamic variable compilation.
     */
    @Transactional
    public CommunicationLog sendMessage(String customerId, String channel, String templateName, String tenantId) {
        Customer customer = customerRepository.findByIdAndTenantId(customerId, tenantId)
                .orElseThrow(() -> new RuntimeException("Customer not found"));

        // Define templates
        String subject = switch (templateName.toLowerCase()) {
            case "discount" -> "Exclusive " + customer.getName() + ": Special 20% Discount Offer!";
            case "win-back" -> "We Miss You, " + customer.getName() + " - Reactivate Today for 1 Month Free!";
            case "renewal" -> "Upcoming Plan Renewal Reminder for " + customer.getName();
            case "support" -> "Personalized Support Outreach for " + customer.getName();
            default -> "Outreach Campaign from RetainAI";
        };

        String offerDetails = switch (templateName.toLowerCase()) {
            case "discount" -> "20% discount on your monthly bill for the next 6 months.";
            case "win-back" -> "1 month free upon reactivation of service.";
            case "renewal" -> "Lock in your current monthly charge rate for another year.";
            case "support" -> "1-on-1 onboarding session with a senior account engineer.";
            default -> "Standard account optimization.";
        };

        String riskReason = customer.getChurnProbability() > 70 ? "unusually low activity combined with high spend" : "potential contract term expiration";

        String messageTemplate = switch (templateName.toLowerCase()) {
            case "discount" -> "Hi {CustomerName}, we noticed you might be facing friction. We value your business, so we are extending a special offer: {OfferDetails}. You are currently on our {SubscriptionPlan} plan.";
            case "win-back" -> "Hi {CustomerName}, we miss you at RetainAI! Reactivate your {SubscriptionPlan} today and receive: {OfferDetails}. Click the link to lock this offer in!";
            case "renewal" -> "Hi {CustomerName}, your {SubscriptionPlan} contract is up for renewal. Renew today and get: {OfferDetails}. Let us know if you need assistance.";
            case "support" -> "Hi {CustomerName}, our team noticed you are experiencing {RiskReason} on your {SubscriptionPlan} plan. We want to help! Here is what we suggest: {OfferDetails}. Let's get on a call.";
            default -> "Hi {CustomerName}, we are reaching out to verify your experience on our {SubscriptionPlan} subscription. Offer Details: {OfferDetails}.";
        };

        // Compile placeholders
        String subscriptionPlan = customer.getContract() == 2 ? "Two Year Contract" : (customer.getContract() == 1 ? "One Year Contract" : "Month-to-Month");
        String messageBody = messageTemplate
                .replace("{CustomerName}", customer.getName())
                .replace("{SubscriptionPlan}", subscriptionPlan)
                .replace("{RiskReason}", riskReason)
                .replace("{OfferDetails}", offerDetails);

        String recipient = "email".equalsIgnoreCase(channel) ? customer.getEmail() : customer.getPhone();
        if (recipient == null || recipient.isBlank()) {
            recipient = "email".equalsIgnoreCase(channel) ? "contact@customer.com" : "+1 (555) 019-2831";
        }

        // Store log
        CommunicationLog log = CommunicationLog.builder()
                .customerId(customerId)
                .customerName(customer.getName())
                .channel(channel.toUpperCase())
                .recipient(recipient)
                .subject(subject)
                .message(messageBody)
                .status("SENT")
                .opened(false)
                .clicked(false)
                .sentAt(LocalDateTime.now())
                .tenantId(tenantId)
                .build();

        logRepository.save(log);

        // Update customer response outbox tracking
        CustomerResponse response = responseRepository.findByCustomerIdAndTenantId(customerId, tenantId)
                .orElse(CustomerResponse.builder()
                        .customerId(customerId)
                        .responseStatus("No Response")
                        .tenantId(tenantId)
                        .followUpCount(0)
                        .build());

        response.setFollowUpCount(response.getFollowUpCount() + 1);
        response.setResponseStatus("Follow-up Pending");
        response.setReceivedAt(LocalDateTime.now());
        responseRepository.save(response);

        // Update high-risk customer follow-up status if applicable
        highRiskRepository.findByCustomerIdAndTenantId(customerId, tenantId)
                .ifPresent(hr -> {
                    hr.setFollowUpStatus("CONTACTED");
                    hr.setCustomerResponseStatus("Follow-up Pending");
                    hr.setUpdatedAt(LocalDateTime.now());
                    highRiskRepository.save(hr);
                });

        return log;
    }

    /**
     * Send bulk campaign.
     */
    @Transactional
    public List<CommunicationLog> sendBulkMessages(List<String> customerIds, String channel, String templateName, String tenantId) {
        List<CommunicationLog> logs = new ArrayList<>();
        for (String customerId : customerIds) {
            try {
                logs.add(sendMessage(customerId, channel, templateName, tenantId));
            } catch (Exception e) {
                // Skip failed records silently to prevent bulk aborts
            }
        }
        return logs;
    }

    /**
     * Simulate customer feedback loop interaction and apply churn risk calibration.
     */
    @Transactional
    public CustomerResponse simulateFeedback(String customerId, String interactionType, String tenantId) {
        Customer customer = customerRepository.findByIdAndTenantId(customerId, tenantId)
                .orElseThrow(() -> new RuntimeException("Customer not found"));

        CustomerResponse response = responseRepository.findByCustomerIdAndTenantId(customerId, tenantId)
                .orElse(CustomerResponse.builder()
                        .customerId(customerId)
                        .responseStatus("No Response")
                        .tenantId(tenantId)
                        .followUpCount(0)
                        .build());

        double oldProb = customer.getChurnProbability();
        double newProb = oldProb;
        String status = customer.getStatus();

        // 1. Calibrate risk scores based on feedback
        switch (interactionType.toUpperCase()) {
            case "POSITIVE_RESPONSE":
                response.setResponseStatus("Interested");
                response.setOpened(true);
                response.setClicked(true);
                response.setResponseText("Hi, thank you for reaching out! I would love to accept this offer.");
                // Positive feedback decreases risk score by -25%
                newProb = Math.max(5.0, oldProb - 25.0);
                status = "ACTIVE";
                
                // Update logs
                logRepository.findByCustomerIdAndTenantIdOrderBySentAtDesc(customerId, tenantId)
                        .stream().findFirst().ifPresent(log -> {
                            log.setOpened(true);
                            log.setClicked(true);
                            log.setResponseReceived(true);
                            logRepository.save(log);
                        });
                break;

            case "NEGATIVE_RESPONSE":
                response.setResponseStatus("Churned");
                response.setOpened(true);
                response.setClicked(false);
                response.setResponseText("Please stop messaging me. I am closing my account next week.");
                // Negative feedback escalates churn probability to critical
                newProb = 95.0;
                status = "CHURNED";
                break;

            case "UNSUBSCRIBE":
                response.setResponseStatus("Churned");
                response.setUnsubscribed(true);
                response.setResponseText("Unsubscribed from marketing communications.");
                // Unsubscribing increases churn probability
                newProb = Math.min(99.0, oldProb + 20.0);
                break;

            case "NO_RESPONSE":
            default:
                response.setResponseStatus("No Response");
                response.setFollowUpCount(response.getFollowUpCount() + 1);
                
                // Unanswered emails after 3 attempts increase churn risk score by +15%
                if (response.getFollowUpCount() >= 3) {
                    newProb = Math.min(99.0, oldProb + 15.0);
                }
                break;
        }

        // Apply calibrated values to customer
        customer.setChurnProbability(newProb);
        customer.setStatus(status);
        
        // Recalculate risk level
        String riskLevel = "LOW";
        if (newProb >= 70.0) {
            riskLevel = "HIGH";
        } else if (newProb >= 40.0) {
            riskLevel = "MEDIUM";
        }
        
        // Low activity + no response = Escalates directly to Critical/High risk
        if ("No Response".equals(response.getResponseStatus()) && customer.getTenure() < 12) {
            riskLevel = "HIGH";
        }
        
        customer.setRiskLevel(riskLevel);
        customer.setUpdatedAt(LocalDateTime.now());
        customerRepository.save(customer);

        // Create alert if escalated to High
        if ("HIGH".equals(riskLevel) && !"HIGH".equals(customer.getRiskLevel())) {
            alertService.createHighRiskAlert(customer);
        }

        // Synchronize High Risk table
        syncHighRiskCustomer(customer, response, tenantId);

        response.setReceivedAt(LocalDateTime.now());
        return responseRepository.save(response);
    }

    /**
     * Synchronize customer status with High Risk Table.
     */
    private void syncHighRiskCustomer(Customer customer, CustomerResponse response, String tenantId) {
        if ("HIGH".equals(customer.getRiskLevel()) || customer.getChurnProbability() >= 60.0) {
            HighRiskCustomer hr = highRiskRepository.findByCustomerIdAndTenantId(customer.getId(), tenantId)
                    .orElse(HighRiskCustomer.builder()
                            .customerId(customer.getId())
                            .tenantId(tenantId)
                            .build());

            String subscriptionPlan = customer.getContract() == 2 ? "Two Year" : (customer.getContract() == 1 ? "One Year" : "Month-to-Month");
            hr.setName(customer.getName());
            hr.setEmail(customer.getEmail());
            hr.setPhone(customer.getPhone());
            hr.setRegion(customer.getPhone() != null && customer.getPhone().contains("+1") ? "North America" : "Europe");
            hr.setSubscriptionPlan(subscriptionPlan);
            hr.setMonthlySpend(customer.getMonthlyCharges());
            hr.setChurnProbability(customer.getChurnProbability());
            
            // Risk level calibration
            String riskLvl = customer.getChurnProbability() >= 85.0 ? "CRITICAL" :
                             customer.getChurnProbability() >= 70.0 ? "HIGH" : "MEDIUM";
            hr.setRiskLevel(riskLvl);
            
            hr.setLastLogin(customer.getCreatedAt() != null ? customer.getCreatedAt().plusDays(5) : LocalDateTime.now());
            hr.setLastActivity(LocalDateTime.now().minusDays(1));
            hr.setCustomerResponseStatus(response.getResponseStatus());
            hr.setAiRecommendation(customer.getRecommendations() != null && !customer.getRecommendations().isEmpty() 
                    ? customer.getRecommendations().get(0) 
                    : "Suggest offering win-back discount immediately.");
            hr.setFollowUpStatus("Follow-up Pending".equals(response.getResponseStatus()) ? "CONTACTED" : "PENDING");
            hr.setUpdatedAt(LocalDateTime.now());
            
            if (hr.getAssignedTeamMember() == null) {
                hr.setAssignedTeamMember("Admin Agent");
            }

            highRiskRepository.save(hr);
        } else {
            // Delete if no longer high risk
            highRiskRepository.findByCustomerIdAndTenantId(customer.getId(), tenantId)
                    .ifPresent(highRiskRepository::delete);
        }
    }

    /**
     * Fetch communication logs.
     */
    public List<CommunicationLog> getOutbox(String tenantId) {
        return logRepository.findByTenantId(tenantId);
    }

    /**
     * Fetch responses.
     */
    public List<CustomerResponse> getResponses(String tenantId) {
        return responseRepository.findByTenantId(tenantId);
    }
}
