package com.retention.controller;

import com.retention.model.DataQualityScore;
import com.retention.model.Dataset;
import com.retention.repository.DatasetRepository;
import com.retention.security.JwtUtil;
import com.retention.service.DataQualityService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/quality")
public class DataQualityController {

    private final DataQualityService qualityService;
    private final DatasetRepository datasetRepository;
    private final JwtUtil jwtUtil;

    public DataQualityController(DataQualityService qualityService, DatasetRepository datasetRepository, JwtUtil jwtUtil) {
        this.qualityService = qualityService;
        this.datasetRepository = datasetRepository;
        this.jwtUtil = jwtUtil;
    }

    @PostMapping("/calculate/{datasetId}")
    public ResponseEntity<DataQualityScore> calculateQuality(
        @PathVariable String datasetId,
        @RequestHeader("Authorization") String authHeader
    ) {
        try {
            String token = authHeader.replace("Bearer ", "");
            String userId = jwtUtil.extractEmail(token);

            Dataset dataset = datasetRepository.findByIdAndUserId(datasetId, userId).orElse(null);
            if (dataset == null) {
                return ResponseEntity.notFound().build();
            }

            DataQualityScore score = qualityService.calculateQualityScore(dataset, userId);
            return ResponseEntity.ok(score);
        } catch (Exception e) {
            return ResponseEntity.status(500).build();
        }
    }

    @GetMapping("/{datasetId}")
    public ResponseEntity<DataQualityScore> getQualityScore(
        @PathVariable String datasetId,
        @RequestHeader("Authorization") String authHeader
    ) {
        try {
            String token = authHeader.replace("Bearer ", "");
            String userId = jwtUtil.extractEmail(token);

            Dataset dataset = datasetRepository.findByIdAndUserId(datasetId, userId).orElse(null);
            if (dataset == null) {
                return ResponseEntity.notFound().build();
            }

            DataQualityScore score = qualityService.getQualityScore(datasetId);
            if (score == null) {
                return ResponseEntity.noContent().build();
            }

            return ResponseEntity.ok(score);
        } catch (Exception e) {
            return ResponseEntity.status(500).build();
        }
    }

    @GetMapping("/{datasetId}/issues")
    public ResponseEntity<?> getQualityIssues(
        @PathVariable String datasetId,
        @RequestHeader("Authorization") String authHeader
    ) {
        try {
            String token = authHeader.replace("Bearer ", "");
            String userId = jwtUtil.extractEmail(token);

            Dataset dataset = datasetRepository.findByIdAndUserId(datasetId, userId).orElse(null);
            if (dataset == null) {
                return ResponseEntity.notFound().build();
            }

            return ResponseEntity.ok(qualityService.getIssues(datasetId));
        } catch (Exception e) {
            return ResponseEntity.status(500).build();
        }
    }

    @GetMapping("/{datasetId}/recommendations")
    public ResponseEntity<?> getRecommendedActions(
        @PathVariable String datasetId,
        @RequestHeader("Authorization") String authHeader
    ) {
        try {
            String token = authHeader.replace("Bearer ", "");
            String userId = jwtUtil.extractEmail(token);

            Dataset dataset = datasetRepository.findByIdAndUserId(datasetId, userId).orElse(null);
            if (dataset == null) {
                return ResponseEntity.notFound().build();
            }

            return ResponseEntity.ok(qualityService.getRecommendedActions(datasetId));
        } catch (Exception e) {
            return ResponseEntity.status(500).build();
        }
    }

    @GetMapping("/{datasetId}/acceptable-for-training")
    public ResponseEntity<Boolean> isAcceptableForTraining(
        @PathVariable String datasetId,
        @RequestHeader("Authorization") String authHeader
    ) {
        try {
            String token = authHeader.replace("Bearer ", "");
            String userId = jwtUtil.extractEmail(token);

            Dataset dataset = datasetRepository.findByIdAndUserId(datasetId, userId).orElse(null);
            if (dataset == null) {
                return ResponseEntity.notFound().build();
            }

            boolean acceptable = qualityService.isAcceptableForTraining(datasetId);
            return ResponseEntity.ok(acceptable);
        } catch (Exception e) {
            return ResponseEntity.status(500).build();
        }
    }
}
