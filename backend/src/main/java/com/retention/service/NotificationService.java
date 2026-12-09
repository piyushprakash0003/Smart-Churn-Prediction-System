package com.retention.service;

import com.retention.model.Notification;
import com.retention.repository.CustomerRepository;
import com.retention.repository.NotificationRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.*;

@Service
public class NotificationService {

    private final NotificationRepository notificationRepository;
    private final CustomerRepository customerRepository;

    @Value("${app.notification.email.enabled:false}")
    private boolean emailEnabled;

    @Value("${app.notification.sms.enabled:false}")
    private boolean smsEnabled;

    @Value("${app.notification.email.from:noreply@retainai.com}")
    private String emailFrom;

    public NotificationService(NotificationRepository notificationRepository, CustomerRepository customerRepository) {
        this.notificationRepository = notificationRepository;
        this.customerRepository = customerRepository;
    }

    /**
     * Send a promotional offer notification to a customer
     */
    @Async
    public void sendOfferNotification(String tenantId, String customerId, String discountType, double discountValue) {
        Optional<com.retention.model.Customer> customerOpt = customerRepository.findByCustomerIdAndTenantId(customerId, tenantId);
        if (customerOpt.isEmpty()) return;
        
        com.retention.model.Customer customer = customerOpt.get();

        Map<String, Object> templateData = new HashMap<>();
        templateData.put("customerName", customer.getCustomerName());
        templateData.put("discountType", discountType);
        templateData.put("discountValue", discountValue);
        templateData.put("expirationDate", LocalDateTime.now().plusDays(7));

        String subject = "Exclusive Offer for You - " + discountValue + "% Off";
        String message = String.format(
                "Dear %s,\n\nWe value your business and would like to offer you a special %s discount.\n\n" +
                "Valid until: %s\n\nBest regards,\nRetain AI Team",
                customer.getCustomerName(), discountType, LocalDateTime.now().plusDays(7)
        );

        sendNotification(tenantId, customerId, "OFFER", message, subject, customer.getEmail(), customer.getPhone(), templateData);
    }

    /**
     * Send a follow-up message to a customer who hasn't responded to the offer
     */
    @Async
    public void sendFollowUpNotification(String tenantId, String customerId, String previousAction) {
        Optional<com.retention.model.Customer> customerOpt = customerRepository.findByCustomerIdAndTenantId(customerId, tenantId);
        if (customerOpt.isEmpty()) return;
        
        com.retention.model.Customer customer = customerOpt.get();

        String subject = "Don't Miss Out - Your Exclusive Offer";
        String message = String.format(
                "Hi %s,\n\nWe noticed you haven't used your exclusive offer yet.\n\n" +
                "It expires in 3 days. Claim it now before it's too late!\n\n" +
                "Best regards,\nRetain AI Team",
                customer.getCustomerName()
        );

        sendNotification(tenantId, customerId, "FOLLOW_UP", message, subject, customer.getEmail(), customer.getPhone(), null);
    }

    /**
     * Send an escalation notification (manual contact/support)
     */
    @Async
    public void sendEscalationNotification(String tenantId, String customerId) {
        Optional<com.retention.model.Customer> customerOpt = customerRepository.findByCustomerIdAndTenantId(customerId, tenantId);
        if (customerOpt.isEmpty()) return;
        
        com.retention.model.Customer customer = customerOpt.get();

        String subject = "We Want to Help - Priority Support";
        String message = String.format(
                "Dear %s,\n\nOur dedicated support team would like to discuss how we can better serve you.\n\n" +
                "A representative will be contacting you shortly.\n\n" +
                "Best regards,\nRetain AI Team",
                customer.getCustomerName()
        );

        sendNotification(tenantId, customerId, "ESCALATION", message, subject, customer.getEmail(), customer.getPhone(), null);
    }

    /**
     * Send a general informational notification
     */
    @Async
    public void sendInformationalNotification(String tenantId, String customerId, String title, String content) {
        Optional<com.retention.model.Customer> customerOpt = customerRepository.findByCustomerIdAndTenantId(customerId, tenantId);
        if (customerOpt.isEmpty()) return;
        
        com.retention.model.Customer customer = customerOpt.get();

        sendNotification(tenantId, customerId, "INFORMATIONAL", content, title, customer.getEmail(), customer.getPhone(), null);
    }

    /**
     * Core method to create and send notifications via multiple channels
     */
    private void sendNotification(String tenantId, String customerId, String type, String message, String subject, String email, String phone, Map<String, Object> templateData) {
        Notification notification = Notification.builder()
                .tenantId(tenantId)
                .customerId(customerId)
                .type(type)
                .message(message)
                .subject(subject)
                .recipientEmail(email)
                .recipientPhone(phone)
                .templateData(templateData)
                .status("PENDING")
                .build();

        // Send via email
        if (emailEnabled && email != null && !email.isEmpty()) {
            notification.setChannel("EMAIL");
            sendEmailNotification(notification);
        }

        // Send via SMS
        if (smsEnabled && phone != null && !phone.isEmpty()) {
            notification.setChannel("SMS");
            sendSmsNotification(notification);
        }

        // Also send in-app notification
        notification.setChannel("IN_APP");
        notification.setStatus("SENT");
        notification.setSentAt(LocalDateTime.now());
        notificationRepository.save(notification);
    }

    /**
     * Send email notification
     */
    @Async
    private void sendEmailNotification(Notification notification) {
        try {
            // TODO: Integrate with JavaMailSender
            // For now, just log it
            notification.setStatus("SENT");
            notification.setSentAt(LocalDateTime.now());
            System.out.println("Email sent to " + notification.getRecipientEmail() + ": " + notification.getSubject());
        } catch (Exception e) {
            notification.setStatus("FAILED");
            notification.setFailureReason(e.getMessage());
        }
        notificationRepository.save(notification);
    }

    /**
     * Send SMS notification
     */
    @Async
    private void sendSmsNotification(Notification notification) {
        try {
            // TODO: Integrate with Twilio or similar SMS service
            // For now, just log it
            notification.setStatus("SENT");
            notification.setSentAt(LocalDateTime.now());
            System.out.println("SMS sent to " + notification.getRecipientPhone() + ": " + notification.getMessage());
        } catch (Exception e) {
            notification.setStatus("FAILED");
            notification.setFailureReason(e.getMessage());
        }
        notificationRepository.save(notification);
    }

    /**
     * Get all notifications for a tenant
     */
    public List<Notification> getNotificationsByTenant(String tenantId) {
        return notificationRepository.findByTenantIdOrderByCreatedAtDesc(tenantId);
    }

    /**
     * Get pending notifications that need to be sent
     */
    public List<Notification> getPendingNotifications(String tenantId) {
        return notificationRepository.findByTenantIdAndStatusOrderByCreatedAtDesc(tenantId, "PENDING");
    }

    /**
     * Get notifications for a specific customer
     */
    public List<Notification> getNotificationsByCustomer(String tenantId, String customerId) {
        return notificationRepository.findByTenantIdAndCustomerIdOrderByCreatedAtDesc(tenantId, customerId);
    }

    /**
     * Mark a notification as opened
     */
    public void markAsOpened(String notificationId) {
        Optional<Notification> notification = notificationRepository.findById(notificationId);
        if (notification.isPresent()) {
            Notification notif = notification.get();
            notif.setStatus("OPENED");
            notif.setOpenedAt(LocalDateTime.now());
            notificationRepository.save(notif);
        }
    }

    /**
     * Get notification statistics
     */
    public Map<String, Object> getNotificationStats(String tenantId) {
        Map<String, Object> stats = new HashMap<>();
        stats.put("totalSent", notificationRepository.findByTenantIdOrderByCreatedAtDesc(tenantId).size());
        stats.put("pendingCount", notificationRepository.countByTenantIdAndStatus(tenantId, "PENDING"));
        stats.put("emailSent", notificationRepository.countByTenantIdAndChannelAndStatus(tenantId, "EMAIL", "SENT"));
        stats.put("smsSent", notificationRepository.countByTenantIdAndChannelAndStatus(tenantId, "SMS", "SENT"));
        stats.put("failedCount", notificationRepository.countByTenantIdAndStatus(tenantId, "FAILED"));
        return stats;
    }
}
