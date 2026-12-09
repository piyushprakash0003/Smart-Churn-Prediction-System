package com.retention.controller;

import com.retention.model.Dataset;
import com.retention.repository.DatasetRepository;
import com.retention.service.DynamicCsvService;
import com.retention.security.JwtUtil;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import java.util.List;

@RestController
@RequestMapping("/api/datasets")
public class DatasetController {

    private final DatasetRepository datasetRepository;
    private final DynamicCsvService csvService;
    private final JwtUtil jwtUtil;

    public DatasetController(DatasetRepository datasetRepository, DynamicCsvService csvService, JwtUtil jwtUtil) {
        this.datasetRepository = datasetRepository;
        this.csvService = csvService;
        this.jwtUtil = jwtUtil;
    }

    @PostMapping("/upload")
    public ResponseEntity<Dataset> uploadDataset(
        @RequestParam("file") MultipartFile file,
        @RequestHeader("Authorization") String authHeader
    ) {
        try {
            String token = authHeader.replace("Bearer ", "");
            String userId = jwtUtil.extractEmail(token);

            if (file.isEmpty()) {
                return ResponseEntity.badRequest().build();
            }

            // Process CSV
            Dataset dataset = csvService.processCSV(file, userId);
            Dataset saved = datasetRepository.save(dataset);

            return ResponseEntity.ok(saved);
        } catch (Exception e) {
            return ResponseEntity.status(500).build();
        }
    }

    @GetMapping("/my-datasets")
    public ResponseEntity<List<Dataset>> getMyDatasets(@RequestHeader("Authorization") String authHeader) {
        try {
            String token = authHeader.replace("Bearer ", "");
            String userId = jwtUtil.extractEmail(token);

            List<Dataset> datasets = datasetRepository.findByUserIdOrderByCreatedAtDesc(userId);
            return ResponseEntity.ok(datasets);
        } catch (Exception e) {
            return ResponseEntity.status(401).build();
        }
    }

    @GetMapping("/{datasetId}")
    public ResponseEntity<Dataset> getDataset(
        @PathVariable String datasetId,
        @RequestHeader("Authorization") String authHeader
    ) {
        try {
            String token = authHeader.replace("Bearer ", "");
            String userId = jwtUtil.extractEmail(token);

            return datasetRepository.findByIdAndUserId(datasetId, userId)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
        } catch (Exception e) {
            return ResponseEntity.status(401).build();
        }
    }

    @DeleteMapping("/{datasetId}")
    public ResponseEntity<Void> deleteDataset(
        @PathVariable String datasetId,
        @RequestHeader("Authorization") String authHeader
    ) {
        try {
            String token = authHeader.replace("Bearer ", "");
            String userId = jwtUtil.extractEmail(token);

            return datasetRepository.findByIdAndUserId(datasetId, userId)
                .map(dataset -> {
                    datasetRepository.delete(dataset);
                    return ResponseEntity.noContent().<Void>build();
                })
                .orElse(ResponseEntity.notFound().build());
        } catch (Exception e) {
            return ResponseEntity.status(401).build();
        }
    }
}
