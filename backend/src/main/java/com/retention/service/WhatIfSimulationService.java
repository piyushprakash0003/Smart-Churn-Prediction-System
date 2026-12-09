package com.retention.service;

import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;

import java.util.*;

@Service
public class WhatIfSimulationService {

    private final WebClient webClient;

    public WhatIfSimulationService(WebClient webClient) {
        this.webClient = webClient;
    }

    /**
     * Simulate the impact of a discount offer on churn probability
     */
    public Map<String, Object> simulateDiscountImpact(
            double currentChurnProbability,
            double discountPercentage,
            String customerSegment) {

        Map<String, Object> result = new HashMap<>();
        
        // Base simulation logic
        // Discount impact varies by segment
        double impactFactor = getSegmentImpactFactor(customerSegment);
        double discountImpact = (discountPercentage / 100.0) * 0.5 * impactFactor;
        
        double newChurnProbability = Math.max(0, currentChurnProbability - discountImpact);
        double churnReduction = currentChurnProbability - newChurnProbability;
        double percentageReduction = (churnReduction / currentChurnProbability) * 100;

        result.put("originalChurnProbability", currentChurnProbability);
        result.put("discountPercentage", discountPercentage);
        result.put("simulatedChurnProbability", newChurnProbability);
        result.put("churnReductionAmount", churnReduction);
        result.put("percentageReduction", Math.round(percentageReduction * 100.0) / 100.0);
        result.put("customerSegment", customerSegment);
        result.put("impactFactor", impactFactor);
        result.put("recommendation", getRecommendation(newChurnProbability, discountPercentage));

        return result;
    }

    /**
     * Simulate the impact of price increase on churn
     */
    public Map<String, Object> simulatePriceIncreaseImpact(
            double currentChurnProbability,
            double priceIncreasePercentage,
            String customerSegment) {

        Map<String, Object> result = new HashMap<>();
        
        // Price increase impact is typically negative
        double impactFactor = getSegmentPriceSensitivity(customerSegment);
        double priceImpact = (priceIncreasePercentage / 100.0) * 0.7 * impactFactor;
        
        double newChurnProbability = Math.min(1.0, currentChurnProbability + priceImpact);
        double churnIncrease = newChurnProbability - currentChurnProbability;
        double percentageIncrease = (churnIncrease / currentChurnProbability) * 100;

        result.put("originalChurnProbability", currentChurnProbability);
        result.put("priceIncreasePercentage", priceIncreasePercentage);
        result.put("simulatedChurnProbability", newChurnProbability);
        result.put("churnIncreaseAmount", churnIncrease);
        result.put("percentageIncrease", Math.round(percentageIncrease * 100.0) / 100.0);
        result.put("customerSegment", customerSegment);
        result.put("impactFactor", impactFactor);
        result.put("riskWarning", getRiskWarning(newChurnProbability));

        return result;
    }

    /**
     * Simulate adding additional services/features
     */
    public Map<String, Object> simulateFeatureAdditionImpact(
            double currentChurnProbability,
            List<String> newFeatures,
            String customerSegment) {

        Map<String, Object> result = new HashMap<>();
        
        // Feature addition impact
        double impactPerFeature = 0.05; // 5% reduction per feature
        double totalImpact = Math.min(currentChurnProbability, newFeatures.size() * impactPerFeature);
        
        double newChurnProbability = Math.max(0, currentChurnProbability - totalImpact);
        double churnReduction = currentChurnProbability - newChurnProbability;

        result.put("originalChurnProbability", currentChurnProbability);
        result.put("newFeatures", newFeatures);
        result.put("featureCount", newFeatures.size());
        result.put("simulatedChurnProbability", newChurnProbability);
        result.put("churnReduction", churnReduction);
        result.put("customerSegment", customerSegment);
        result.put("estimatedImplementationCost", estimateCost(newFeatures));
        result.put("roi", calculateROI(churnReduction, estimateCost(newFeatures)));

        return result;
    }

    /**
     * Simulate customer retention campaign effectiveness
     */
    public Map<String, Object> simulateRetentionCampaign(
            int totalCustomersAtRisk,
            double averageChurnProbability,
            String campaignType) {

        Map<String, Object> result = new HashMap<>();
        
        // Campaign effectiveness varies by type
        double effectivenessRate = getEffectivenessRate(campaignType);
        int customersRetained = (int) (totalCustomersAtRisk * effectivenessRate);
        double costPerCustomer = getCampaignCostPerCustomer(campaignType);
        double totalCost = customersRetained * costPerCustomer;
        double averageCustomerLifetimeValue = 5000; // Example value
        double totalSavings = customersRetained * averageCustomerLifetimeValue;
        double roi = (totalSavings - totalCost) / totalCost * 100;

        result.put("totalCustomersAtRisk", totalCustomersAtRisk);
        result.put("averageChurnProbability", Math.round(averageChurnProbability * 100.0) / 100.0);
        result.put("campaignType", campaignType);
        result.put("effectivenessRate", effectivenessRate * 100 + "%");
        result.put("estimatedRetainedCustomers", customersRetained);
        result.put("costPerCustomer", costPerCustomer);
        result.put("totalCampaignCost", totalCost);
        result.put("estimatedRevenueSaved", totalSavings);
        result.put("estimatedROI", Math.round(roi * 100.0) / 100.0 + "%");

        return result;
    }

    /**
     * Multi-factor scenario simulation
     */
    public Map<String, Object> simulateComplexScenario(Map<String, Object> parameters) {
        Map<String, Object> result = new HashMap<>();
        
        double currentChurnProbability = ((Number) parameters.getOrDefault("churnProbability", 0.5)).doubleValue();
        double discountPercentage = ((Number) parameters.getOrDefault("discountPercentage", 0)).doubleValue();
        double priceIncreasePercentage = ((Number) parameters.getOrDefault("priceIncreasePercentage", 0)).doubleValue();
        @SuppressWarnings("unchecked")
        List<String> newFeatures = (List<String>) parameters.getOrDefault("newFeatures", new ArrayList<>());
        String customerSegment = (String) parameters.getOrDefault("customerSegment", "STANDARD");
        
        // Calculate combined impact
        double discountImpact = discountPercentage > 0 ? 
            (discountPercentage / 100.0) * 0.5 * getSegmentImpactFactor(customerSegment) : 0;
        double priceImpact = priceIncreasePercentage > 0 ? 
            (priceIncreasePercentage / 100.0) * 0.7 * getSegmentPriceSensitivity(customerSegment) : 0;
        double featureImpact = newFeatures.size() * 0.05;
        
        double netImpact = (discountImpact + featureImpact) - priceImpact;
        double newChurnProbability = Math.max(0, Math.min(1.0, currentChurnProbability - netImpact));
        
        result.put("scenario", "Complex Multi-Factor");
        result.put("originalChurnProbability", currentChurnProbability);
        result.put("simulatedChurnProbability", Math.round(newChurnProbability * 10000.0) / 10000.0);
        result.put("netImpact", Math.round(netImpact * 10000.0) / 10000.0);
        result.put("factors", Map.of(
            "discountImpact", Math.round(discountImpact * 10000.0) / 10000.0,
            "featureImpact", Math.round(featureImpact * 10000.0) / 10000.0,
            "priceImpact", Math.round(priceImpact * 10000.0) / 10000.0
        ));
        result.put("confidenceLevel", calculateConfidence(parameters));

        return result;
    }

    // Helper methods
    
    private double getSegmentImpactFactor(String segment) {
        return switch (segment) {
            case "PREMIUM" -> 0.6; // Less sensitive to discount
            case "STANDARD" -> 1.0; // Normal sensitivity
            case "BUDGET" -> 1.4; // More sensitive to discount
            default -> 1.0;
        };
    }

    private double getSegmentPriceSensitivity(String segment) {
        return switch (segment) {
            case "PREMIUM" -> 0.8; // Less price sensitive
            case "STANDARD" -> 1.0; // Normal sensitivity
            case "BUDGET" -> 1.3; // More price sensitive
            default -> 1.0;
        };
    }

    private String getRecommendation(double newChurnProbability, double discount) {
        if (newChurnProbability < 0.3 && discount < 15) {
            return "Optimal: Low churn risk with minimal discount impact";
        } else if (newChurnProbability < 0.3) {
            return "Discount is higher than needed, consider reducing it";
        } else if (newChurnProbability < 0.5) {
            return "Moderate risk: Recommended action would be beneficial";
        } else {
            return "High risk: Stronger intervention needed beyond discount";
        }
    }

    private String getRiskWarning(double churnProbability) {
        if (churnProbability > 0.8) {
            return "⚠️ CRITICAL: Severe churn risk detected";
        } else if (churnProbability > 0.6) {
            return "⚠️ WARNING: High churn probability";
        }
        return "✓ Risk level acceptable";
    }

    private double estimateCost(List<String> features) {
        // Rough estimation: each feature costs ~$5000-$10000
        return features.size() * 7500;
    }

    private double calculateROI(double churnReduction, double cost) {
        double averageLTV = 5000;
        double savings = churnReduction * averageLTV;
        return (savings - cost) / cost * 100;
    }

    private double getEffectivenessRate(String campaignType) {
        return switch (campaignType) {
            case "DISCOUNT_OFFER" -> 0.35;
            case "PERSONALIZED_MESSAGE" -> 0.25;
            case "PREMIUM_FEATURES" -> 0.45;
            case "CUSTOMER_SERVICE" -> 0.30;
            case "COMBINED" -> 0.55;
            default -> 0.30;
        };
    }

    private double getCampaignCostPerCustomer(String campaignType) {
        return switch (campaignType) {
            case "DISCOUNT_OFFER" -> 50;
            case "PERSONALIZED_MESSAGE" -> 5;
            case "PREMIUM_FEATURES" -> 100;
            case "CUSTOMER_SERVICE" -> 75;
            case "COMBINED" -> 150;
            default -> 50;
        };
    }

    private String calculateConfidence(Map<String, Object> parameters) {
        // Confidence increases with more parameters specified
        long paramCount = parameters.values().stream().filter(Objects::nonNull).count();
        if (paramCount >= 4) return "HIGH";
        if (paramCount >= 2) return "MEDIUM";
        return "LOW";
    }
}
