package com.retention.repository;

import com.retention.model.HighRiskCustomer;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface HighRiskCustomerRepository extends JpaRepository<HighRiskCustomer, String> {
    List<HighRiskCustomer> findByTenantId(String tenantId);
    Optional<HighRiskCustomer> findByCustomerIdAndTenantId(String customerId, String tenantId);
    List<HighRiskCustomer> findByRiskLevelAndTenantId(String riskLevel, String tenantId);
    void deleteByCustomerIdAndTenantId(String customerId, String tenantId);
}
