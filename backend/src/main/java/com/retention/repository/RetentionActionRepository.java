package com.retention.repository;

import com.retention.model.RetentionAction;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDateTime;
import java.util.List;

public interface RetentionActionRepository extends JpaRepository<RetentionAction, String> {
    List<RetentionAction> findByTenantIdAndCustomerIdOrderByCreatedAtDesc(String tenantId, String customerId);
    List<RetentionAction> findByTenantIdOrderByCreatedAtDesc(String tenantId);
    List<RetentionAction> findByTenantIdAndStatusOrderByActionDateAsc(String tenantId, String status);
    List<RetentionAction> findByTenantIdAndStepOrderByActionDateDesc(String tenantId, int step);
    List<RetentionAction> findByTenantIdAndOutcomeOrderByCreatedAtDesc(String tenantId, String outcome);
    List<RetentionAction> findByTenantIdAndActionDateBetween(String tenantId, LocalDateTime startDate, LocalDateTime endDate);
    long countByTenantIdAndOutcome(String tenantId, String outcome);
}
