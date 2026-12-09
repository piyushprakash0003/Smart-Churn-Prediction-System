package com.retention.controller;

import com.retention.model.Dataset;
import com.retention.model.ThresholdConfig;
import com.retention.repository.DatasetRepository;
import com.retention.security.JwtUtil;
import com.retention.service.ThresholdService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/thresholds")
public class ThresholdController {

    private final ThresholdService thresholdService;
    private final DatasetRepository datasetRepository;
    private final JwtUtil jwtUtil;

    public ThresholdController(ThresholdService thresholdService, DatasetRepository datasetRepository, JwtUtil jwtUtil) {
        this.thresholdService = thresholdService;
        this.datasetRepository = datasetRepository;
        this.jwtUtil = jwtUtil;
    }

    @GetMapping("/{datasetId}")
    public ResponseEntity<ThresholdConfig> getThresholds(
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

            ThresholdConfig config = thresholdService.getOrCreateThresholdConfig(datasetId, userId);
            return ResponseEntity.ok(config);
        } catch (Exception e) {
            return ResponseEntity.status(500).build();
        }
    }

    @PostMapping("/{datasetId}")
    public ResponseEntity<ThresholdConfig> updateThresholds(
        @PathVariable String datasetId,
        @RequestBody ThresholdConfig config,
        @RequestHeader("Authorization") String authHeader
    ) {
        try {
            String token = authHeader.replace("Bearer ", "");
            String userId = jwtUtil.extractEmail(token);

            Dataset dataset = datasetRepository.findByIdAndUserId(datasetId, userId).orElse(null);
            if (dataset == null) {
                return ResponseEntity.notFound().build();
            }

            ThresholdConfig updated = thresholdService.updateThresholdConfig(datasetId, config);
            return ResponseEntity.ok(updated);
        } catch (Exception e) {
            return ResponseEntity.status(500).build();
        }
    }

    @PostMapping("/{datasetId}/reset-defaults")
    public ResponseEntity<ThresholdConfig> resetDefaults(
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

            ThresholdConfig defaults = new ThresholdConfig(datasetId, userId);
            ThresholdConfig saved = thresholdService.updateThresholdConfig(datasetId, defaults);
            return ResponseEntity.ok(saved);
        } catch (Exception e) {
            return ResponseEntity.status(500).build();
        }
    }
}
