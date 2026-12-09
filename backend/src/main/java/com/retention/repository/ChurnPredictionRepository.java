package com.retention.repository;

import com.retention.model.ChurnPrediction;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface ChurnPredictionRepository extends JpaRepository<ChurnPrediction, String> {
    List<ChurnPrediction> findByTenantId(String tenantId);
    List<ChurnPrediction> findByCustomerIdAndTenantIdOrderByPredictedAtDesc(String customerId, String tenantId);
}
