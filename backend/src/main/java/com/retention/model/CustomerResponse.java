package com.retention.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "customer_responses")
public class CustomerResponse {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private String id;

    @Column(nullable = false)
    private String customerId;

    private String responseStatus; // Responded, No Response, Interested, Retained, Follow-up Pending, Churned
    private LocalDateTime receivedAt = LocalDateTime.now();
    
    @Column(columnDefinition = "TEXT")
    private String responseText;
    
    private boolean opened = false;
    private boolean clicked = false;
    private boolean unsubscribed = false;
    private int followUpCount = 0;
    private String tenantId;

    public CustomerResponse() {}

    public static Builder builder() { return new Builder(); }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getCustomerId() { return customerId; }
    public void setCustomerId(String customerId) { this.customerId = customerId; }

    public String getResponseStatus() { return responseStatus; }
    public void setResponseStatus(String responseStatus) { this.responseStatus = responseStatus; }

    public LocalDateTime getReceivedAt() { return receivedAt; }
    public void setReceivedAt(LocalDateTime receivedAt) { this.receivedAt = receivedAt; }

    public String getResponseText() { return responseText; }
    public void setResponseText(String responseText) { this.responseText = responseText; }

    public boolean isOpened() { return opened; }
    public void setOpened(boolean opened) { this.opened = opened; }

    public boolean isClicked() { return clicked; }
    public void setClicked(boolean clicked) { this.clicked = clicked; }

    public boolean isUnsubscribed() { return unsubscribed; }
    public void setUnsubscribed(boolean unsubscribed) { this.unsubscribed = unsubscribed; }

    public int getFollowUpCount() { return followUpCount; }
    public void setFollowUpCount(int followUpCount) { this.followUpCount = followUpCount; }

    public String getTenantId() { return tenantId; }
    public void setTenantId(String tenantId) { this.tenantId = tenantId; }

    public static class Builder {
        private final CustomerResponse c = new CustomerResponse();
        public Builder customerId(String v) { c.customerId = v; return this; }
        public Builder responseStatus(String v) { c.responseStatus = v; return this; }
        public Builder responseText(String v) { c.responseText = v; return this; }
        public Builder tenantId(String v) { c.tenantId = v; return this; }
        public Builder opened(boolean v) { c.opened = v; return this; }
        public Builder clicked(boolean v) { c.clicked = v; return this; }
        public Builder unsubscribed(boolean v) { c.unsubscribed = v; return this; }
        public Builder followUpCount(int v) { c.followUpCount = v; return this; }
        public Builder receivedAt(LocalDateTime v) { c.receivedAt = v; return this; }
        public CustomerResponse build() { return c; }
    }
}
