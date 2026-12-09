package com.retention.controller;

import com.retention.model.Dataset;
import com.retention.repository.DatasetRepository;
import com.retention.security.JwtUtil;
import com.retention.service.DataCleaningService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.Map;

@RestController
@RequestMapping("/api/cleaning")
public class CleaningController {

    private final DataCleaningService cleaningService;
    private final DatasetRepository datasetRepository;
    private final JwtUtil jwtUtil;

    public CleaningController(DataCleaningService cleaningService, DatasetRepository datasetRepository, JwtUtil jwtUtil) {
        this.cleaningService = cleaningService;
        this.datasetRepository = datasetRepository;
        this.jwtUtil = jwtUtil;
    }

    @GetMapping("/{datasetId}/preview")
    public ResponseEntity<Map<String, Object>> getCleaningPreview(
        @PathVariable String datasetId,
        @RequestParam(defaultValue = "10") int rowLimit,
        @RequestHeader("Authorization") String authHeader
    ) {
        try {
            String token = authHeader.replace("Bearer ", "");
            String userId = jwtUtil.extractEmail(token);

            Dataset dataset = datasetRepository.findByIdAndUserId(datasetId, userId).orElse(null);
            if (dataset == null) {
                return ResponseEntity.notFound().build();
            }

            Map<String, Object> preview = cleaningService.getCleaningPreview(dataset, rowLimit);
            return ResponseEntity.ok(preview);
        } catch (Exception e) {
            return ResponseEntity.status(500).build();
        }
    }

    @GetMapping("/{datasetId}/suggested-actions")
    public ResponseEntity<?> getSuggestedCleaningActions(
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

            return ResponseEntity.ok(cleaningService.getSuggestedCleaningActions(dataset));
        } catch (Exception e) {
            return ResponseEntity.status(500).build();
        }
    }

    @PostMapping("/{datasetId}/auto-clean")
    public ResponseEntity<Dataset> autoClean(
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

            Dataset cleaned = cleaningService.autoClean(dataset);
            Dataset saved = datasetRepository.save(cleaned);
            return ResponseEntity.ok(saved);
        } catch (Exception e) {
            return ResponseEntity.status(500).build();
        }
    }

    @GetMapping("/{datasetId}/manual-prep")
    public ResponseEntity<Map<String, Object>> prepareForManualCleaning(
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

            Map<String, Object> prep = cleaningService.prepareForManualCleaning(dataset);
            return ResponseEntity.ok(prep);
        } catch (Exception e) {
            return ResponseEntity.status(500).build();
        }
    }
}
