package com.retention.repository;

import com.retention.model.CommunicationLog;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface CommunicationLogRepository extends JpaRepository<CommunicationLog, String> {
    List<CommunicationLog> findByTenantId(String tenantId);
    List<CommunicationLog> findByCustomerIdAndTenantIdOrderBySentAtDesc(String customerId, String tenantId);
    long countByChannelAndTenantId(String channel, String tenantId);
    long countByStatusAndTenantId(String status, String tenantId);
}
