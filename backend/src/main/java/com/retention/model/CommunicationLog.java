package com.retention.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "communication_logs")
public class CommunicationLog {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private String id;

    private String customerId;
    private String customerName;
    private String channel; // EMAIL, SMS
    private String recipient; // Email address or phone number
    private String subject;
    
    @Column(columnDefinition = "TEXT")
    private String message;
    
    private LocalDateTime sentAt = LocalDateTime.now();
    private String status = "SENT"; // SENT, DELIVERED, FAILED
    private boolean opened = false;
    private boolean clicked = false;
    private boolean responseReceived = false;
    private String tenantId;

    public CommunicationLog() {}

    public static Builder builder() { return new Builder(); }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getCustomerId() { return customerId; }
    public void setCustomerId(String customerId) { this.customerId = customerId; }

    public String getCustomerName() { return customerName; }
    public void setCustomerName(String customerName) { this.customerName = customerName; }

    public String getChannel() { return channel; }
    public void setChannel(String channel) { this.channel = channel; }

    public String getRecipient() { return recipient; }
    public void setRecipient(String recipient) { this.recipient = recipient; }

    public String getSubject() { return subject; }
    public void setSubject(String subject) { this.subject = subject; }

    public String getMessage() { return message; }
    public void setMessage(String message) { this.message = message; }

    public LocalDateTime getSentAt() { return sentAt; }
    public void setSentAt(LocalDateTime sentAt) { this.sentAt = sentAt; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public boolean isOpened() { return opened; }
    public void setOpened(boolean opened) { this.opened = opened; }

    public boolean isClicked() { return clicked; }
    public void setClicked(boolean clicked) { this.clicked = clicked; }

    public boolean isResponseReceived() { return responseReceived; }
    public void setResponseReceived(boolean responseReceived) { this.responseReceived = responseReceived; }

    public String getTenantId() { return tenantId; }
    public void setTenantId(String tenantId) { this.tenantId = tenantId; }

    public static class Builder {
        private final CommunicationLog c = new CommunicationLog();
        public Builder customerId(String v) { c.customerId = v; return this; }
        public Builder customerName(String v) { c.customerName = v; return this; }
        public Builder channel(String v) { c.channel = v; return this; }
        public Builder recipient(String v) { c.recipient = v; return this; }
        public Builder subject(String v) { c.subject = v; return this; }
        public Builder message(String v) { c.message = v; return this; }
        public Builder status(String v) { c.status = v; return this; }
        public Builder tenantId(String v) { c.tenantId = v; return this; }
        public Builder opened(boolean v) { c.opened = v; return this; }
        public Builder clicked(boolean v) { c.clicked = v; return this; }
        public Builder responseReceived(boolean v) { c.responseReceived = v; return this; }
        public Builder sentAt(LocalDateTime v) { c.sentAt = v; return this; }
        public CommunicationLog build() { return c; }
    }
}
