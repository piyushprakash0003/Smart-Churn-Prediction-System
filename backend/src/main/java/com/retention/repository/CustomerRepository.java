package com.retention.repository;

import com.retention.model.Customer;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface CustomerRepository extends JpaRepository<Customer, String> {
    Optional<Customer> findByCustomerId(String customerId);
    Optional<Customer> findByIdAndTenantId(String id, String tenantId);
    Optional<Customer> findByCustomerIdAndTenantId(String customerId, String tenantId);
    List<Customer> findByTenantId(String tenantId);
    List<Customer> findByTenantIdOrderByCreatedAtDesc(String tenantId);
    List<Customer> findByRiskLevelAndTenantId(String riskLevel, String tenantId);
    List<Customer> findByStatusAndTenantId(String status, String tenantId);
    long countByTenantId(String tenantId);
    long countByStatusAndTenantId(String status, String tenantId);
    long countByRiskLevelAndTenantId(String riskLevel, String tenantId);

    @Query("SELECT c FROM Customer c WHERE c.tenantId = :tenantId AND c.churnProbability >= :threshold")
    List<Customer> findHighRiskByTenant(@Param("tenantId") String tenantId, @Param("threshold") double threshold);
}
