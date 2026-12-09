package com.retention.repository;

import com.retention.model.ThresholdConfig;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface ThresholdConfigRepository extends JpaRepository<ThresholdConfig, String> {
    Optional<ThresholdConfig> findByDatasetId(String datasetId);
    List<ThresholdConfig> findByUserId(String userId);
    void deleteByDatasetId(String datasetId);
}
