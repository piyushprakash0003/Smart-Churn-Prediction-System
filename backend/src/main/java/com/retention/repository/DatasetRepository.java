package com.retention.repository;

import com.retention.model.Dataset;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface DatasetRepository extends JpaRepository<Dataset, String> {
    List<Dataset> findByUserId(String userId);
    Optional<Dataset> findByIdAndUserId(String id, String userId);
    List<Dataset> findByUserIdOrderByCreatedAtDesc(String userId);
}
