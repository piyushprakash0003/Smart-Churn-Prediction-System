package com.retention.repository;

import com.retention.model.CustomerResponse;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface CustomerResponseRepository extends JpaRepository<CustomerResponse, String> {
    List<CustomerResponse> findByTenantId(String tenantId);
    Optional<CustomerResponse> findByCustomerIdAndTenantId(String customerId, String tenantId);
}
