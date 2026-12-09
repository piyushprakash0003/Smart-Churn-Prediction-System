package com.retention.service;

import org.springframework.stereotype.Service;
import java.util.*;
import java.util.regex.Pattern;

@Service
public class DomainDetectionService {

    /**
     * Detect the domain type based on column names
     */
    public String detectDomain(List<String> columnNames) {
        Map<String, Integer> domainScores = new HashMap<>();
        domainScores.put("TELECOM", 0);
        domainScores.put("BANKING", 0);
        domainScores.put("ECOMMERCE", 0);
        domainScores.put("SAAS", 0);
        domainScores.put("INSURANCE", 0);

        if (columnNames == null || columnNames.isEmpty()) {
            return "UNKNOWN";
        }

        String columnsLower = String.join(" ", columnNames).toLowerCase();

        // Telecom indicators
        if (hasKeywords(columnsLower, "internet", "service", "tenure", "contract", "churn", "phone", "data", "bandwidth")) {
            domainScores.put("TELECOM", domainScores.get("TELECOM") + 5);
        }
        if (hasKeywords(columnsLower, "monthly", "charges", "total", "international", "voicemail", "call")) {
            domainScores.put("TELECOM", domainScores.get("TELECOM") + 3);
        }

        // Banking indicators
        if (hasKeywords(columnsLower, "account", "balance", "credit", "loan", "interest", "deposit", "withdrawal")) {
            domainScores.put("BANKING", domainScores.get("BANKING") + 5);
        }
        if (hasKeywords(columnsLower, "transaction", "fraud", "score", "rating", "payment", "customer")) {
            domainScores.put("BANKING", domainScores.get("BANKING") + 3);
        }

        // E-commerce indicators
        if (hasKeywords(columnsLower, "product", "order", "purchase", "cart", "review", "rating", "category")) {
            domainScores.put("ECOMMERCE", domainScores.get("ECOMMERCE") + 5);
        }
        if (hasKeywords(columnsLower, "price", "discount", "promotion", "merchant", "seller", "invoice")) {
            domainScores.put("ECOMMERCE", domainScores.get("ECOMMERCE") + 3);
        }

        // SaaS indicators
        if (hasKeywords(columnsLower, "subscription", "plan", "feature", "user", "license", "api", "uptime")) {
            domainScores.put("SAAS", domainScores.get("SAAS") + 5);
        }
        if (hasKeywords(columnsLower, "login", "session", "usage", "integration", "deployment")) {
            domainScores.put("SAAS", domainScores.get("SAAS") + 3);
        }

        // Insurance indicators
        if (hasKeywords(columnsLower, "policy", "premium", "claim", "coverage", "deductible", "beneficiary")) {
            domainScores.put("INSURANCE", domainScores.get("INSURANCE") + 5);
        }
        if (hasKeywords(columnsLower, "risk", "underwriting", "agent", "renewal", "expiration")) {
            domainScores.put("INSURANCE", domainScores.get("INSURANCE") + 3);
        }

        // Find the domain with highest score
        return domainScores.entrySet().stream()
                .max(Map.Entry.comparingByValue())
                .map(e -> e.getValue() > 0 ? e.getKey() : "UNKNOWN")
                .orElse("UNKNOWN");
    }

    /**
     * Get domain-specific metrics and KPIs
     */
    public Map<String, Object> getDomainMetrics(String domain) {
        return switch (domain) {
            case "TELECOM" -> getTelecomMetrics();
            case "BANKING" -> getBankingMetrics();
            case "ECOMMERCE" -> getEcommerceMetrics();
            case "SAAS" -> getSaasMetrics();
            case "INSURANCE" -> getInsuranceMetrics();
            default -> getGenericMetrics();
        };
    }

    /**
     * Get domain-specific UI configuration
     */
    public Map<String, Object> getDomainUIConfig(String domain) {
        Map<String, Object> config = new HashMap<>();
        config.put("domain", domain);
        config.put("primaryColor", getDomainColor(domain));
        config.put("icon", getDomainIcon(domain));
        config.put("metrics", getDomainMetrics(domain));
        config.put("visualizations", getDomainVisualizations(domain));
        config.put("recommendations", getDomainRecommendations(domain));
        return config;
    }

    /**
     * Suggest missing important columns for better predictions
     */
    public List<String> suggestMissingColumns(String domain, List<String> existingColumns) {
        List<String> suggestions = new ArrayList<>();
        Set<String> existing = new HashSet<>(existingColumns);

        List<String> requiredColumns = switch (domain) {
            case "TELECOM" -> Arrays.asList(
                "tenure", "monthly_charges", "total_charges", "contract", 
                "internet_service", "phone_service", "streaming_service", "churn"
            );
            case "BANKING" -> Arrays.asList(
                "account_age", "balance", "monthly_income", "transaction_frequency",
                "credit_score", "num_products", "is_active_member", "churn"
            );
            case "ECOMMERCE" -> Arrays.asList(
                "customer_lifetime_value", "avg_order_value", "purchase_frequency",
                "days_since_last_purchase", "num_reviews", "avg_rating", "churn"
            );
            case "SAAS" -> Arrays.asList(
                "subscription_length", "monthly_revenue", "feature_usage_score",
                "support_tickets", "api_calls", "login_frequency", "churn"
            );
            case "INSURANCE" -> Arrays.asList(
                "policy_tenure", "premium_amount", "claim_frequency", "claims_amount",
                "coverage_type", "renewal_count", "churn"
            );
            default -> Arrays.asList(
                "customer_id", "tenure", "total_value", "activity_score", "churn"
            );
        };

        for (String column : requiredColumns) {
            if (!existing.contains(column)) {
                suggestions.add(column);
            }
        }

        return suggestions;
    }

    // Helper methods

    private boolean hasKeywords(String text, String... keywords) {
        for (String keyword : keywords) {
            if (text.contains(keyword)) {
                return true;
            }
        }
        return false;
    }

    private Map<String, Object> getTelecomMetrics() {
        Map<String, Object> metrics = new HashMap<>();
        metrics.put("churnRate", "23.5%");
        metrics.put("avgTenure", "32 months");
        metrics.put("arvPerCustomer", "$2,500");
        metrics.put("contractTypes", Arrays.asList("Month-to-month", "One year", "Two year"));
        return metrics;
    }

    private Map<String, Object> getBankingMetrics() {
        Map<String, Object> metrics = new HashMap<>();
        metrics.put("churnRate", "15.2%");
        metrics.put("avgBalance", "$45,000");
        metrics.put("accountAge", "8.5 years");
        metrics.put("focusAreas", Arrays.asList("Deposits", "Loans", "Credit Cards"));
        return metrics;
    }

    private Map<String, Object> getEcommerceMetrics() {
        Map<String, Object> metrics = new HashMap<>();
        metrics.put("churnRate", "35.0%");
        metrics.put("avgOrderValue", "$85");
        metrics.put("customerLifetimeValue", "$1,200");
        metrics.put("focusAreas", Arrays.asList("Repeat Purchases", "Cart Recovery", "Reviews"));
        return metrics;
    }

    private Map<String, Object> getSaasMetrics() {
        Map<String, Object> metrics = new HashMap<>();
        metrics.put("churnRate", "5.2%");
        metrics.put("mrr", "$5,000");
        metrics.put("avgContractValue", "$1,500/month");
        metrics.put("focusAreas", Arrays.asList("Feature Adoption", "Support Quality", "Pricing"));
        return metrics;
    }

    private Map<String, Object> getInsuranceMetrics() {
        Map<String, Object> metrics = new HashMap<>();
        metrics.put("churnRate", "10.5%");
        metrics.put("avgPremium", "$120/month");
        metrics.put("renewalRate", "89.5%");
        metrics.put("focusAreas", Arrays.asList("Claims Processing", "Rates", "Service Quality"));
        return metrics;
    }

    private Map<String, Object> getGenericMetrics() {
        Map<String, Object> metrics = new HashMap<>();
        metrics.put("note", "Domain-specific metrics will appear once domain is detected");
        return metrics;
    }

    private String getDomainColor(String domain) {
        return switch (domain) {
            case "TELECOM" -> "#FF6B6B";
            case "BANKING" -> "#4ECDC4";
            case "ECOMMERCE" -> "#FFE66D";
            case "SAAS" -> "#95E1D3";
            case "INSURANCE" -> "#C44569";
            default -> "#95A5A6";
        };
    }

    private String getDomainIcon(String domain) {
        return switch (domain) {
            case "TELECOM" -> "📱";
            case "BANKING" -> "🏦";
            case "ECOMMERCE" -> "🛒";
            case "SAAS" -> "☁️";
            case "INSURANCE" -> "🛡️";
            default -> "📊";
        };
    }

    private List<String> getDomainVisualizations(String domain) {
        return switch (domain) {
            case "TELECOM" -> Arrays.asList(
                "Churn by Contract Type", "Revenue Impact", "Service Usage Trends",
                "Monthly Charges Distribution", "Tenure vs Churn"
            );
            case "BANKING" -> Arrays.asList(
                "Churn by Account Age", "Balance vs Churn", "Product Adoption",
                "Transaction Frequency", "Credit Score Impact"
            );
            case "ECOMMERCE" -> Arrays.asList(
                "Churn by Purchase Frequency", "CLV Distribution", "Review Impact",
                "Days Since Purchase", "Order Value Trends"
            );
            case "SAAS" -> Arrays.asList(
                "Churn by Feature Usage", "MRR Trend", "Support Quality Impact",
                "Login Frequency", "Expansion Revenue"
            );
            case "INSURANCE" -> Arrays.asList(
                "Churn by Policy Type", "Premium vs Renewal", "Claims Impact",
                "Policy Age", "Coverage Distribution"
            );
            default -> Arrays.asList(
                "Churn Distribution", "Tenure vs Risk", "Value Distribution",
                "Activity Score", "Risk Trend"
            );
        };
    }

    private List<String> getDomainRecommendations(String domain) {
        return switch (domain) {
            case "TELECOM" -> Arrays.asList(
                "Lock in long-term contracts", "Bundle services", "Reduce monthly billing friction",
                "Improve customer service response time", "Offer loyalty rewards"
            );
            case "BANKING" -> Arrays.asList(
                "Cross-sell additional products", "Personalize interest rates",
                "Improve mobile banking experience", "Reduce transaction fees",
                "Offer wealth management services"
            );
            case "ECOMMERCE" -> Arrays.asList(
                "Implement loyalty program", "Personalize recommendations",
                "Optimize checkout process", "Send re-engagement emails",
                "Offer exclusive member discounts"
            );
            case "SAAS" -> Arrays.asList(
                "Improve onboarding", "Increase feature adoption", "Enhance support",
                "Implement usage-based pricing", "Build partner ecosystem"
            );
            case "INSURANCE" -> Arrays.asList(
                "Simplify claims process", "Offer policy customization",
                "Provide usage-based discounts", "Improve agent communication",
                "Build multi-year discounts"
            );
            default -> Arrays.asList(
                "Improve customer engagement", "Personalize offers",
                "Enhance customer service", "Implement loyalty program",
                "Regular check-ins with customers"
            );
        };
    }
}
