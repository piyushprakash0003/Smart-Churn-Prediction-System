package com.retention.controller;

import com.retention.model.CommunicationLog;
import com.retention.model.CustomerResponse;
import com.retention.model.HighRiskCustomer;
import com.retention.repository.HighRiskCustomerRepository;
import com.retention.repository.UserRepository;
import com.retention.service.CommunicationService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/crm")
public class CommunicationController {

    private final CommunicationService crmService;
    private final HighRiskCustomerRepository highRiskRepository;
    private final UserRepository userRepository;

    public CommunicationController(
            CommunicationService crmService,
            HighRiskCustomerRepository highRiskRepository,
            UserRepository userRepository) {
        this.crmService = crmService;
        this.highRiskRepository = highRiskRepository;
        this.userRepository = userRepository;
    }

    private String getTenantId(UserDetails user) {
        return userRepository.findByEmail(user.getUsername())
                .map(u -> u.getId())
                .orElse("default");
    }

    @PostMapping("/send")
    public ResponseEntity<CommunicationLog> sendMessage(
            @RequestParam String customerId,
            @RequestParam String channel,
            @RequestParam String templateName,
            @AuthenticationPrincipal UserDetails user) {
        return ResponseEntity.ok(crmService.sendMessage(customerId, channel, templateName, getTenantId(user)));
    }

    @PostMapping("/send-bulk")
    public ResponseEntity<List<CommunicationLog>> sendBulk(
            @RequestBody BulkSendRequest request,
            @AuthenticationPrincipal UserDetails user) {
        return ResponseEntity.ok(crmService.sendBulkMessages(
                request.getCustomerIds(),
                request.getChannel(),
                request.getTemplateName(),
                getTenantId(user)
        ));
    }

    @GetMapping("/outbox")
    public ResponseEntity<List<CommunicationLog>> getOutbox(@AuthenticationPrincipal UserDetails user) {
        return ResponseEntity.ok(crmService.getOutbox(getTenantId(user)));
    }

    @GetMapping("/responses")
    public ResponseEntity<List<CustomerResponse>> getResponses(@AuthenticationPrincipal UserDetails user) {
        return ResponseEntity.ok(crmService.getResponses(getTenantId(user)));
    }

    @PostMapping("/simulate-feedback")
    public ResponseEntity<CustomerResponse> simulateFeedback(
            @RequestParam String customerId,
            @RequestParam String interactionType,
            @AuthenticationPrincipal UserDetails user) {
        return ResponseEntity.ok(crmService.simulateFeedback(customerId, interactionType, getTenantId(user)));
    }

    @GetMapping("/high-risk")
    public ResponseEntity<List<HighRiskCustomer>> getHighRisk(@AuthenticationPrincipal UserDetails user) {
        return ResponseEntity.ok(highRiskRepository.findByTenantId(getTenantId(user)));
    }

    @PutMapping("/high-risk/{id}/assign")
    public ResponseEntity<HighRiskCustomer> assignAgent(
            @PathVariable String id,
            @RequestParam String agentName,
            @AuthenticationPrincipal UserDetails user) {
        String tenantId = getTenantId(user);
        HighRiskCustomer hr = highRiskRepository.findById(id)
                .filter(c -> tenantId.equals(c.getTenantId()))
                .orElseThrow(() -> new RuntimeException("High-risk record not found"));
        
        hr.setAssignedTeamMember(agentName);
        hr.setUpdatedAt(LocalDateTime.now());
        return ResponseEntity.ok(highRiskRepository.save(hr));
    }

    @PutMapping("/high-risk/{id}/status")
    public ResponseEntity<HighRiskCustomer> updateFollowUpStatus(
            @PathVariable String id,
            @RequestParam String status,
            @AuthenticationPrincipal UserDetails user) {
        String tenantId = getTenantId(user);
        HighRiskCustomer hr = highRiskRepository.findById(id)
                .filter(c -> tenantId.equals(c.getTenantId()))
                .orElseThrow(() -> new RuntimeException("High-risk record not found"));
        
        hr.setFollowUpStatus(status.toUpperCase());
        hr.setUpdatedAt(LocalDateTime.now());
        return ResponseEntity.ok(highRiskRepository.save(hr));
    }

    public static class BulkSendRequest {
        private List<String> customerIds;
        private String channel;
        private String templateName;

        public BulkSendRequest() {}

        public List<String> getCustomerIds() { return customerIds; }
        public void setCustomerIds(List<String> customerIds) { this.customerIds = customerIds; }
        public String getChannel() { return channel; }
        public void setChannel(String channel) { this.channel = channel; }
        public String getTemplateName() { return templateName; }
        public void setTemplateName(String templateName) { this.templateName = templateName; }
    }
}
