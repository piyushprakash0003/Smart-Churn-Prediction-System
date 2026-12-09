package com.retention.repository;

import com.retention.model.Notification;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDateTime;
import java.util.List;

public interface NotificationRepository extends JpaRepository<Notification, String> {
    List<Notification> findByTenantIdAndCustomerIdOrderByCreatedAtDesc(String tenantId, String customerId);
    List<Notification> findByTenantIdOrderByCreatedAtDesc(String tenantId);
    List<Notification> findByTenantIdAndStatusOrderByCreatedAtDesc(String tenantId, String status);
    List<Notification> findByTenantIdAndChannelAndStatusOrderByCreatedAtDesc(String tenantId, String channel, String status);
    List<Notification> findByTenantIdAndScheduledAtBeforeAndStatusOrderByScheduledAtAsc(String tenantId, LocalDateTime now, String status);
    long countByTenantIdAndStatus(String tenantId, String status);
    long countByTenantIdAndChannelAndStatus(String tenantId, String channel, String status);
}
