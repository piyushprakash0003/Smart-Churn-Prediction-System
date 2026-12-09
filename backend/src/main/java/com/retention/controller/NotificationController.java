package com.retention.controller;

import com.retention.model.Notification;
import com.retention.repository.UserRepository;
import com.retention.service.NotificationService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/notifications")
public class NotificationController {

    private final NotificationService notificationService;
    private final UserRepository userRepository;

    public NotificationController(NotificationService notificationService, UserRepository userRepository) {
        this.notificationService = notificationService;
        this.userRepository = userRepository;
    }

    /**
     * Get all notifications for the current user's tenant
     */
    @GetMapping
    public ResponseEntity<List<Notification>> getNotifications(
            @AuthenticationPrincipal UserDetails user) {
        String tenantId = getTenantId(user);
        return ResponseEntity.ok(notificationService.getNotificationsByTenant(tenantId));
    }

    /**
     * Get notifications for a specific customer
     */
    @GetMapping("/customer/{customerId}")
    public ResponseEntity<List<Notification>> getCustomerNotifications(
            @PathVariable String customerId,
            @AuthenticationPrincipal UserDetails user) {
        String tenantId = getTenantId(user);
        return ResponseEntity.ok(notificationService.getNotificationsByCustomer(tenantId, customerId));
    }

    /**
     * Get pending notifications
     */
    @GetMapping("/pending")
    public ResponseEntity<List<Notification>> getPendingNotifications(
            @AuthenticationPrincipal UserDetails user) {
        String tenantId = getTenantId(user);
        return ResponseEntity.ok(notificationService.getPendingNotifications(tenantId));
    }

    /**
     * Mark notification as opened
     */
    @PutMapping("/{notificationId}/opened")
    public ResponseEntity<Map<String, String>> markAsOpened(
            @PathVariable String notificationId) {
        notificationService.markAsOpened(notificationId);
        return ResponseEntity.ok(Map.of("status", "success", "message", "Notification marked as opened"));
    }

    /**
     * Get notification statistics
     */
    @GetMapping("/stats")
    public ResponseEntity<Map<String, Object>> getNotificationStats(
            @AuthenticationPrincipal UserDetails user) {
        String tenantId = getTenantId(user);
        return ResponseEntity.ok(notificationService.getNotificationStats(tenantId));
    }

    /**
     * Send offer notification to a customer
     */
    @PostMapping("/send-offer")
    public ResponseEntity<Map<String, String>> sendOfferNotification(
            @RequestBody SendOfferRequest request,
            @AuthenticationPrincipal UserDetails user) {
        String tenantId = getTenantId(user);
        notificationService.sendOfferNotification(tenantId, request.getCustomerId(), request.getDiscountType(), request.getDiscountValue());
        return ResponseEntity.ok(Map.of("status", "success", "message", "Offer notification sent"));
    }

    public static class SendOfferRequest {
        private String customerId;
        private String discountType;
        private double discountValue;

        public String getCustomerId() { return customerId; }
        public void setCustomerId(String customerId) { this.customerId = customerId; }
        public String getDiscountType() { return discountType; }
        public void setDiscountType(String discountType) { this.discountType = discountType; }
        public double getDiscountValue() { return discountValue; }
        public void setDiscountValue(double discountValue) { this.discountValue = discountValue; }
    }

    private String getTenantId(UserDetails user) {
        return userRepository.findByEmail(user.getUsername())
                .map(found -> found.getId())
                .orElse("default");
    }
}
