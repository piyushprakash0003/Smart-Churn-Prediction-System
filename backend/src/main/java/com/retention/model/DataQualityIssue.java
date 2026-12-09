package com.retention.model;

public class DataQualityIssue {
    private String issue;
    private String severity; // LOW, MEDIUM, HIGH
    private String column;
    private String suggestedAction;
    private double impact; // 0-100, how much it affects quality score

    public DataQualityIssue() {}

    public DataQualityIssue(String issue, String severity, String column, String suggestedAction, double impact) {
        this.issue = issue;
        this.severity = severity;
        this.column = column;
        this.suggestedAction = suggestedAction;
        this.impact = impact;
    }

    // Getters and Setters
    public String getIssue() { return issue; }
    public void setIssue(String issue) { this.issue = issue; }

    public String getSeverity() { return severity; }
    public void setSeverity(String severity) { this.severity = severity; }

    public String getColumn() { return column; }
    public void setColumn(String column) { this.column = column; }

    public String getSuggestedAction() { return suggestedAction; }
    public void setSuggestedAction(String suggestedAction) { this.suggestedAction = suggestedAction; }

    public double getImpact() { return impact; }
    public void setImpact(double impact) { this.impact = impact; }
}
