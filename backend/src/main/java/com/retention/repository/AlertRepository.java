package com.retention.repository;

import com.retention.model.Alert;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface AlertRepository extends JpaRepository<Alert, String> {
    List<Alert> findByTenantIdOrderByCreatedAtDesc(String tenantId);
    List<Alert> findTop10ByTenantIdAndReadFalseOrderByCreatedAtDesc(String tenantId);
    List<Alert> findByTenantIdAndReadFalseOrderByCreatedAtDesc(String tenantId);
    long countByTenantIdAndReadFalse(String tenantId);
}
