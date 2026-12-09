package com.retention.service;

import com.retention.model.ThresholdConfig;
import com.retention.repository.ThresholdConfigRepository;
import org.springframework.stereotype.Service;
import java.util.Optional;

@Service
public class ThresholdService {

    private final ThresholdConfigRepository thresholdRepository;

    public ThresholdService(ThresholdConfigRepository thresholdRepository) {
        this.thresholdRepository = thresholdRepository;
    }

    /**
     * Create or get default threshold config for dataset
     */
    public ThresholdConfig getOrCreateThresholdConfig(String datasetId, String userId) {
        Optional<ThresholdConfig> existing = thresholdRepository.findByDatasetId(datasetId);
        
        if (existing.isPresent()) {
            return existing.get();
        }
        
        // Create default config
        ThresholdConfig config = new ThresholdConfig.Builder()
            .datasetId(datasetId)
            .userId(userId)
            .usageThreshold(100.0)
            .spendThreshold(50.0)
            .timePeriod("MONTHLY")
            .lowValueFilterEnabled(false)
            .minRowsThreshold(100)
            .trainingDataSplitRatio(0.8)
            .build();
        
        return thresholdRepository.save(config);
    }

    /**
     * Update threshold configuration
     */
    public ThresholdConfig updateThresholdConfig(String datasetId, ThresholdConfig updates) {
        Optional<ThresholdConfig> existing = thresholdRepository.findByDatasetId(datasetId);
        
        if (existing.isEmpty()) {
            throw new RuntimeException("Threshold config not found for dataset: " + datasetId);
        }
        
        ThresholdConfig config = existing.get();
        
        if (updates.getUsageThreshold() >= 0) {
            config.setUsageThreshold(updates.getUsageThreshold());
        }
        if (updates.getSpendThreshold() >= 0) {
            config.setSpendThreshold(updates.getSpendThreshold());
        }
        if (updates.getTimePeriod() != null) {
            config.setTimePeriod(updates.getTimePeriod());
        }
        config.setLowValueFilterEnabled(updates.isLowValueFilterEnabled());
        
        return thresholdRepository.save(config);
    }

    /**
     * Get threshold config for dataset
     */
    public ThresholdConfig getThresholdConfig(String datasetId) {
        return thresholdRepository.findByDatasetId(datasetId).orElse(null);
    }

    /**
     * Check if customer should be filtered as low-value
     */
    public boolean isLowValueCustomer(double usage, double spend, ThresholdConfig config) {
        if (!config.isLowValueFilterEnabled()) {
            return false;
        }
        
        return usage <= config.getUsageThreshold() && spend <= config.getSpendThreshold();
    }
}
