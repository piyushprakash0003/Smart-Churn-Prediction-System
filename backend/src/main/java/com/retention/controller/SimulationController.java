package com.retention.controller;

import com.retention.service.WhatIfSimulationService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@RequestMapping("/api/simulation")
public class SimulationController {

    private final WhatIfSimulationService simulationService;

    public SimulationController(WhatIfSimulationService simulationService) {
        this.simulationService = simulationService;
    }

    /**
     * Simulate discount impact on churn probability
     */
    @PostMapping("/discount-impact")
    public ResponseEntity<Map<String, Object>> simulateDiscountImpact(
            @RequestBody DiscountImpactRequest request) {
        Map<String, Object> result = simulationService.simulateDiscountImpact(
                request.getCurrentChurnProbability(),
                request.getDiscountPercentage(),
                request.getCustomerSegment()
        );
        return ResponseEntity.ok(result);
    }

    /**
     * Simulate price increase impact on churn
     */
    @PostMapping("/price-increase-impact")
    public ResponseEntity<Map<String, Object>> simulatePriceIncreaseImpact(
            @RequestBody PriceIncreaseRequest request) {
        Map<String, Object> result = simulationService.simulatePriceIncreaseImpact(
                request.getCurrentChurnProbability(),
                request.getPriceIncreasePercentage(),
                request.getCustomerSegment()
        );
        return ResponseEntity.ok(result);
    }

    /**
     * Simulate adding new features/services
     */
    @PostMapping("/feature-addition-impact")
    public ResponseEntity<Map<String, Object>> simulateFeatureAdditionImpact(
            @RequestBody FeatureAdditionRequest request) {
        Map<String, Object> result = simulationService.simulateFeatureAdditionImpact(
                request.getCurrentChurnProbability(),
                request.getNewFeatures(),
                request.getCustomerSegment()
        );
        return ResponseEntity.ok(result);
    }

    /**
     * Simulate retention campaign effectiveness
     */
    @PostMapping("/campaign-effectiveness")
    public ResponseEntity<Map<String, Object>> simulateRetentionCampaign(
            @RequestBody CampaignSimulationRequest request) {
        Map<String, Object> result = simulationService.simulateRetentionCampaign(
                request.getTotalCustomersAtRisk(),
                request.getAverageChurnProbability(),
                request.getCampaignType()
        );
        return ResponseEntity.ok(result);
    }

    /**
     * Simulate complex multi-factor scenario
     */
    @PostMapping("/complex-scenario")
    public ResponseEntity<Map<String, Object>> simulateComplexScenario(
            @RequestBody Map<String, Object> parameters) {
        Map<String, Object> result = simulationService.simulateComplexScenario(parameters);
        return ResponseEntity.ok(result);
    }

    // Request DTOs
    
    public static class DiscountImpactRequest {
        private double currentChurnProbability;
        private double discountPercentage;
        private String customerSegment;

        public double getCurrentChurnProbability() { return currentChurnProbability; }
        public void setCurrentChurnProbability(double currentChurnProbability) { this.currentChurnProbability = currentChurnProbability; }
        public double getDiscountPercentage() { return discountPercentage; }
        public void setDiscountPercentage(double discountPercentage) { this.discountPercentage = discountPercentage; }
        public String getCustomerSegment() { return customerSegment; }
        public void setCustomerSegment(String customerSegment) { this.customerSegment = customerSegment; }
    }

    public static class PriceIncreaseRequest {
        private double currentChurnProbability;
        private double priceIncreasePercentage;
        private String customerSegment;

        public double getCurrentChurnProbability() { return currentChurnProbability; }
        public void setCurrentChurnProbability(double currentChurnProbability) { this.currentChurnProbability = currentChurnProbability; }
        public double getPriceIncreasePercentage() { return priceIncreasePercentage; }
        public void setPriceIncreasePercentage(double priceIncreasePercentage) { this.priceIncreasePercentage = priceIncreasePercentage; }
        public String getCustomerSegment() { return customerSegment; }
        public void setCustomerSegment(String customerSegment) { this.customerSegment = customerSegment; }
    }

    public static class FeatureAdditionRequest {
        private double currentChurnProbability;
        private List<String> newFeatures;
        private String customerSegment;

        public double getCurrentChurnProbability() { return currentChurnProbability; }
        public void setCurrentChurnProbability(double currentChurnProbability) { this.currentChurnProbability = currentChurnProbability; }
        public List<String> getNewFeatures() { return newFeatures; }
        public void setNewFeatures(List<String> newFeatures) { this.newFeatures = newFeatures; }
        public String getCustomerSegment() { return customerSegment; }
        public void setCustomerSegment(String customerSegment) { this.customerSegment = customerSegment; }
    }

    public static class CampaignSimulationRequest {
        private int totalCustomersAtRisk;
        private double averageChurnProbability;
        private String campaignType;

        public int getTotalCustomersAtRisk() { return totalCustomersAtRisk; }
        public void setTotalCustomersAtRisk(int totalCustomersAtRisk) { this.totalCustomersAtRisk = totalCustomersAtRisk; }
        public double getAverageChurnProbability() { return averageChurnProbability; }
        public void setAverageChurnProbability(double averageChurnProbability) { this.averageChurnProbability = averageChurnProbability; }
        public String getCampaignType() { return campaignType; }
        public void setCampaignType(String campaignType) { this.campaignType = campaignType; }
    }
}
