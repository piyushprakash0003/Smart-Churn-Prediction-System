package com.retention.service;

import com.retention.model.Customer;
import com.retention.repository.CustomerRepository;
import org.springframework.stereotype.Service;

import java.io.ByteArrayOutputStream;
import java.io.PrintWriter;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;

@Service
public class ExportService {

    private final CustomerRepository customerRepository;

    public ExportService(CustomerRepository customerRepository) {
        this.customerRepository = customerRepository;
    }

    /**
     * Export high-risk customers to CSV
     */
    public byte[] exportHighRiskCustomersToCSV(String tenantId) throws Exception {
        ByteArrayOutputStream outputStream = new ByteArrayOutputStream();
        PrintWriter writer = new PrintWriter(outputStream);

        // Write header
        writer.println("Customer ID,Name,Email,Phone,Churn Probability,Risk Score,Status,Created At,Last Updated");

        // Get all customers and filter high-risk
        List<Customer> customers = customerRepository.findByTenantId(tenantId);
        customers.stream()
                .filter(c -> c.getChurnProbability() > 0.6)
                .forEach(c -> {
                    writer.println(String.format("%s,%s,%s,%s,%.2f,%d,%s,%s,%s",
                            c.getCustomerId(),
                            c.getCustomerName(),
                            c.getEmail() != null ? c.getEmail() : "",
                            c.getPhone() != null ? c.getPhone() : "",
                            c.getChurnProbability(),
                            calculateRiskScore(c.getChurnProbability()),
                            c.getStatus(),
                            c.getCreatedAt(),
                            c.getUpdatedAt()
                    ));
                });

        writer.flush();
        writer.close();
        return outputStream.toByteArray();
    }

    /**
     * Export churn report with summary statistics
     */
    public byte[] exportChurnReportToCSV(String tenantId) throws Exception {
        ByteArrayOutputStream outputStream = new ByteArrayOutputStream();
        PrintWriter writer = new PrintWriter(outputStream);

        List<Customer> customers = customerRepository.findByTenantId(tenantId);

        // Summary section
        writer.println("CHURN REPORT SUMMARY");
        writer.println("Generated Date," + LocalDateTime.now());
        writer.println();

        writer.println("STATISTICS");
        writer.println("Total Customers," + customers.size());
        
        long churnedCount = customers.stream().filter(c -> c.getChurnProbability() > 0.5).count();
        double churnRate = (double) churnedCount / customers.size() * 100;
        writer.println("Churned Count," + churnedCount);
        writer.println("Churn Rate (%)," + String.format("%.2f", churnRate));

        double avgChurnProb = customers.stream()
                .mapToDouble(Customer::getChurnProbability)
                .average()
                .orElse(0.0);
        writer.println("Average Churn Probability," + String.format("%.2f", avgChurnProb));

        writer.println();
        writer.println();
        writer.println("DETAILED CUSTOMER DATA");
        writer.println("Customer ID,Name,Email,Churn Probability,Risk Level,Status");

        customers.forEach(c -> {
            String riskLevel = getRiskLevel(c.getChurnProbability());
            writer.println(String.format("%s,%s,%s,%.2f,%s,%s",
                    c.getCustomerId(),
                    c.getCustomerName(),
                    c.getEmail() != null ? c.getEmail() : "",
                    c.getChurnProbability(),
                    riskLevel,
                    c.getStatus()
            ));
        });

        writer.flush();
        writer.close();
        return outputStream.toByteArray();
    }

    /**
     * Export retention action history
     */
    public byte[] exportRetentionActionsToCSV(String tenantId) throws Exception {
        ByteArrayOutputStream outputStream = new ByteArrayOutputStream();
        PrintWriter writer = new PrintWriter(outputStream);

        writer.println("Customer ID,Action Type,Step,Status,Outcome,Risk Score,Discount Type,Discount Value,Action Date,Completed Date,Response,Notes");

        // This would need the RetentionActionRepository to be injected
        // For now, creating a placeholder
        
        writer.flush();
        writer.close();
        return outputStream.toByteArray();
    }

    /**
     * Export prediction history for a customer
     */
    public byte[] exportCustomerPredictionHistory(String tenantId, String customerId) throws Exception {
        ByteArrayOutputStream outputStream = new ByteArrayOutputStream();
        PrintWriter writer = new PrintWriter(outputStream);

        Optional<Customer> customer = customerRepository.findByCustomerIdAndTenantId(customerId, tenantId);
        if (customer.isEmpty()) {
            throw new IllegalArgumentException("Customer not found");
        }

        Customer c = customer.get();
        writer.println("PREDICTION HISTORY FOR: " + c.getCustomerName());
        writer.println("Generated Date," + LocalDateTime.now());
        writer.println();

        writer.println("Current Prediction");
        writer.println("Churn Probability," + String.format("%.2f", c.getChurnProbability()));
        writer.println("Risk Score," + calculateRiskScore(c.getChurnProbability()));
        writer.println("Risk Level," + getRiskLevel(c.getChurnProbability()));
        writer.println();

        // Prediction history (if available in Customer model)
        if (c.getPredictionHistory() != null && !c.getPredictionHistory().isEmpty()) {
            writer.println("HISTORICAL PREDICTIONS");
            writer.println("Prediction Date,Churn Probability,Risk Score");
            
            // This assumes Customer has a predictionHistory field
            // Format: Map<LocalDateTime, Double>
        }

        writer.flush();
        writer.close();
        return outputStream.toByteArray();
    }

    /**
     * Helper method to calculate risk score (0-100) from churn probability
     */
    private int calculateRiskScore(Double churnProbability) {
        if (churnProbability == null) return 0;
        return (int) (churnProbability * 100);
    }

    /**
     * Helper method to get risk level
     */
    private String getRiskLevel(Double churnProbability) {
        if (churnProbability == null) return "LOW";
        if (churnProbability >= 0.8) return "CRITICAL";
        if (churnProbability >= 0.6) return "HIGH";
        if (churnProbability >= 0.4) return "MEDIUM";
        return "LOW";
    }

    /**
     * Export to JSON format
     */
    public String exportHighRiskCustomersToJSON(String tenantId) throws Exception {
        List<Customer> customers = customerRepository.findByTenantId(tenantId);
        
        List<Map<String, Object>> highRiskCustomers = new ArrayList<>();
        customers.stream()
                .filter(c -> c.getChurnProbability() > 0.6)
                .forEach(c -> {
                    Map<String, Object> customerData = new HashMap<>();
                    customerData.put("customerId", c.getCustomerId());
                    customerData.put("name", c.getCustomerName());
                    customerData.put("email", c.getEmail());
                    customerData.put("phone", c.getPhone());
                    customerData.put("churnProbability", c.getChurnProbability());
                    customerData.put("riskScore", calculateRiskScore(c.getChurnProbability()));
                    customerData.put("riskLevel", getRiskLevel(c.getChurnProbability()));
                    customerData.put("status", c.getStatus());
                    highRiskCustomers.add(customerData);
                });

        // Simple JSON serialization (in production, use Jackson)
        return highRiskCustomers.toString();
    }
}
