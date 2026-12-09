package com.retention.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "reports")
public class Report {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private String id;

    private String title;
    private String type; // PDF, CSV, EXCEL
    private LocalDateTime generatedAt = LocalDateTime.now();
    private String generatedBy;
    private String fileUrl;
    
    @Column(columnDefinition = "TEXT")
    private String statsSummary; // JSON details
    
    private String tenantId;

    public Report() {}

    public static Builder builder() { return new Builder(); }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public String getType() { return type; }
    public void setType(String type) { this.type = type; }

    public LocalDateTime getGeneratedAt() { return generatedAt; }
    public void setGeneratedAt(LocalDateTime generatedAt) { this.generatedAt = generatedAt; }

    public String getGeneratedBy() { return generatedBy; }
    public void setGeneratedBy(String generatedBy) { this.generatedBy = generatedBy; }

    public String getFileUrl() { return fileUrl; }
    public void setFileUrl(String fileUrl) { this.fileUrl = fileUrl; }

    public String getStatsSummary() { return statsSummary; }
    public void setStatsSummary(String statsSummary) { this.statsSummary = statsSummary; }

    public String getTenantId() { return tenantId; }
    public void setTenantId(String tenantId) { this.tenantId = tenantId; }

    public static class Builder {
        private final Report r = new Report();
        public Builder title(String v) { r.title = v; return this; }
        public Builder type(String v) { r.type = v; return this; }
        public Builder generatedBy(String v) { r.generatedBy = v; return this; }
        public Builder fileUrl(String v) { r.fileUrl = v; return this; }
        public Builder statsSummary(String v) { r.statsSummary = v; return this; }
        public Builder tenantId(String v) { r.tenantId = v; return this; }
        public Builder generatedAt(LocalDateTime v) { r.generatedAt = v; return this; }
        public Report build() { return r; }
    }
}
