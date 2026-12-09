package com.retention.repository;

import com.retention.model.DataQualityScore;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface DataQualityScoreRepository extends JpaRepository<DataQualityScore, String> {
    Optional<DataQualityScore> findByDatasetId(String datasetId);
    List<DataQualityScore> findByUserId(String userId);
    List<DataQualityScore> findByUserIdOrderByCreatedAtDesc(String userId);
    void deleteByDatasetId(String datasetId);
}
