package com.retention.repository;

import com.retention.model.CustomColumn;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface CustomColumnRepository extends JpaRepository<CustomColumn, String> {
    List<CustomColumn> findByDatasetId(String datasetId);
    List<CustomColumn> findByDatasetIdAndActive(String datasetId, boolean active);
    List<CustomColumn> findByUserIdAndDatasetId(String userId, String datasetId);
    void deleteByDatasetId(String datasetId);
}
