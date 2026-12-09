package com.retention.service;

import com.retention.model.Alert;
import com.retention.model.Customer;
import com.retention.repository.AlertRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class AlertService {

    private final AlertRepository alertRepository;

    public AlertService(AlertRepository alertRepository) {
        this.alertRepository = alertRepository;
    }

    public void createHighRiskAlert(Customer customer) {
        Alert alert = Alert.builder()
                .customerId(customer.getId())
                .customerName(customer.getName())
                .type("HIGH_RISK")
                .message(String.format(
                    "Customer %s has %.1f%% churn probability — immediate action required.",
                    customer.getName(), customer.getChurnProbability()))
                .riskLevel(customer.getRiskLevel())
                .churnProbability(customer.getChurnProbability())
                .tenantId(customer.getTenantId())
                .build();
        alertRepository.save(alert);
    }

    public List<Alert> getAlerts(String tenantId) {
        return alertRepository.findByTenantIdOrderByCreatedAtDesc(tenantId);
    }

    public List<Alert> getUnreadAlerts(String tenantId) {
        return alertRepository.findByTenantIdAndReadFalseOrderByCreatedAtDesc(tenantId);
    }

    public List<Alert> getUnreadAlertsPreview(String tenantId) {
        return alertRepository.findTop10ByTenantIdAndReadFalseOrderByCreatedAtDesc(tenantId);
    }

    public long getUnreadCount(String tenantId) {
        return alertRepository.countByTenantIdAndReadFalse(tenantId);
    }

    public void markAllRead(String tenantId) {
        List<Alert> unread = alertRepository.findByTenantIdAndReadFalseOrderByCreatedAtDesc(tenantId);
        unread.forEach(a -> a.setRead(true));
        alertRepository.saveAll(unread);
    }

    public void markRead(String alertId) {
        alertRepository.findById(alertId).ifPresent(a -> {
            a.setRead(true);
            alertRepository.save(a);
        });
    }

    public void deleteAlert(String alertId) {
        alertRepository.deleteById(alertId);
    }
}
