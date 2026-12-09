package com.retention.model;

public enum DatasetType {
    TELECOM("Telecommunications", new String[]{"monthly_charges", "total_charges", "tenure", "contract", "churn"}),
    ECOMMERCE("E-Commerce", new String[]{"frequency", "monetary", "recency", "ltv", "churn"}),
    BANKING("Banking", new String[]{"balance", "transaction_count", "savings_rate", "credit_score", "churn"}),
    SAAS("SaaS", new String[]{"mrr", "usage_hours", "feature_adoption", "support_tickets", "churn"}),
    INSURANCE("Insurance", new String[]{"premium", "claims_count", "policy_duration", "risk_score", "churn"}),
    CUSTOM("Custom", new String[]{});

    private final String displayName;
    private final String[] expectedColumns;

    DatasetType(String displayName, String[] expectedColumns) {
        this.displayName = displayName;
        this.expectedColumns = expectedColumns;
    }

    public String getDisplayName() {
        return displayName;
    }

    public String[] getExpectedColumns() {
        return expectedColumns;
    }
}
