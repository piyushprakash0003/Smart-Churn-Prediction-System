package com.retention.service;

import com.retention.dto.CustomerDto;
import com.retention.model.Customer;
import com.retention.repository.CustomerRepository;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.YearMonth;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
public class CustomerService {

    private static final String MODEL_VERSION = "gradient-boosting-v1";

    private final CustomerRepository customerRepository;
    private final AlertService alertService;
    private final WebClient mlWebClient;

    public CustomerService(CustomerRepository customerRepository, AlertService alertService, WebClient mlWebClient) {
        this.customerRepository = customerRepository;
        this.alertService = alertService;
        this.mlWebClient = mlWebClient;
    }

    public CustomerDto.Response createAndPredict(CustomerDto.CreateRequest req, String tenantId) {
        Customer customer = Customer.builder()
                .customerId(resolveCustomerId(req.getCustomerId()))
                .name(req.getName())
                .email(req.getEmail())
                .phone(req.getPhone())
                .tenure(req.getTenure())
                .monthlyCharges(req.getMonthlyCharges())
                .totalCharges(req.getTotalCharges())
                .contract(req.getContract())
                .internetService(req.getInternetService())
                .tenantId(tenantId)
                .build();

        applyPrediction(customer, callMlService(buildMlPayload(req.getTenure(), req.getMonthlyCharges(), req.getTotalCharges(), req.getContract(), req.getInternetService())));
        customerRepository.save(customer);
        createAlertIfNeeded(customer);
        return toResponse(customer);
    }

    public List<CustomerDto.Response> getAllCustomers(String tenantId) {
        return customerRepository.findByTenantIdOrderByCreatedAtDesc(tenantId)
                .stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    public CustomerDto.Response getCustomer(String id, String tenantId) {
        return toResponse(requireCustomer(id, tenantId));
    }

    public CustomerDto.Response updateCustomer(String id, CustomerDto.CreateRequest req, String tenantId) {
        Customer existing = requireCustomer(id, tenantId);
        existing.setName(req.getName());
        existing.setEmail(req.getEmail());
        existing.setPhone(req.getPhone());
        existing.setTenure(req.getTenure());
        existing.setMonthlyCharges(req.getMonthlyCharges());
        existing.setTotalCharges(req.getTotalCharges());
        existing.setContract(req.getContract());
        existing.setInternetService(req.getInternetService());
        existing.setUpdatedAt(LocalDateTime.now());

        applyPrediction(existing, callMlService(buildMlPayload(req.getTenure(), req.getMonthlyCharges(), req.getTotalCharges(), req.getContract(), req.getInternetService())));
        customerRepository.save(existing);
        createAlertIfNeeded(existing);
        return toResponse(existing);
    }

    public CustomerDto.Response updateStatus(String id, String tenantId, String status) {
        Customer customer = requireCustomer(id, tenantId);
        customer.setStatus(status == null || status.isBlank() ? customer.getStatus() : status.toUpperCase());
        customer.setUpdatedAt(LocalDateTime.now());
        customerRepository.save(customer);
        return toResponse(customer);
    }

    public List<CustomerDto.Response> bulkImportHighRisk(CustomerDto.BulkImportRequest request, String tenantId) {
        List<CustomerDto.Response> imported = new ArrayList<>();
        for (CustomerDto.BulkImportCustomer item : request.getCustomers()) {
            Customer customer = Customer.builder()
                    .customerId(resolveCustomerId(item.getCustomerId()))
                    .name(item.getName() == null || item.getName().isBlank() ? item.getCustomerId() : item.getName())
                    .email(item.getEmail())
                    .phone(item.getPhone())
                    .tenure(item.getTenure())
                    .monthlyCharges(item.getMonthlyCharges())
                    .totalCharges(item.getTotalCharges())
                    .contract(item.getContract())
                    .internetService(item.getInternetService())
                    .tenantId(tenantId)
                    .status("ACTIVE")
                    .build();

            applyPrediction(customer, callMlService(buildMlPayload(item.getTenure(), item.getMonthlyCharges(), item.getTotalCharges(), item.getContract(), item.getInternetService())));
            customerRepository.save(customer);
            createAlertIfNeeded(customer);
            imported.add(toResponse(customer));
        }
        return imported;
    }

    public void deleteCustomer(String id, String tenantId) {
        customerRepository.delete(requireCustomer(id, tenantId));
    }

    public CustomerDto.DashboardStats getDashboardStats(String tenantId) {
        long total = customerRepository.countByTenantId(tenantId);
        long active = customerRepository.countByStatusAndTenantId("ACTIVE", tenantId);
        long churned = customerRepository.countByStatusAndTenantId("CHURNED", tenantId);
        long highRisk = customerRepository.countByRiskLevelAndTenantId("HIGH", tenantId);
        long medRisk = customerRepository.countByRiskLevelAndTenantId("MEDIUM", tenantId);
        long lowRisk = customerRepository.countByRiskLevelAndTenantId("LOW", tenantId);

        List<Customer> all = customerRepository.findByTenantId(tenantId);
        double avgChurn = all.stream().mapToDouble(Customer::getChurnProbability).average().orElse(0);
        double totalRevenue = all.stream().mapToDouble(Customer::getMonthlyCharges).sum();
        double revenueAtRisk = all.stream().filter(c -> "HIGH".equals(c.getRiskLevel())).mapToDouble(Customer::getMonthlyCharges).sum();
        double churnRate = total > 0 ? (double) churned / total * 100 : 0;

        List<Map<String, Object>> riskDist = List.of(
                Map.of("name", "High Risk", "value", highRisk, "color", "#ef4444"),
                Map.of("name", "Medium Risk", "value", medRisk, "color", "#f59e0b"),
                Map.of("name", "Low Risk", "value", lowRisk, "color", "#22c55e")
        );

        return CustomerDto.DashboardStats.builder()
                .totalCustomers(total)
                .activeCustomers(active)
                .churnedCustomers(churned)
                .highRiskCount(highRisk)
                .mediumRiskCount(medRisk)
                .lowRiskCount(lowRisk)
                .avgChurnProbability(round(avgChurn))
                .monthlyChurnRate(round(churnRate))
                .totalRevenue(round(totalRevenue))
                .revenueAtRisk(round(revenueAtRisk))
                .riskDistribution(riskDist)
                .monthlyChurnTrend(List.of())
                .unreadAlerts(alertService.getUnreadCount(tenantId))
                .build();
    }

    public List<Map<String, Object>> getTopHighRiskCustomers(String tenantId, int limit) {
        return customerRepository.findHighRiskByTenant(tenantId, 60.0)
                .stream()
                .sorted(Comparator.comparingDouble(Customer::getChurnProbability).reversed())
                .limit(limit)
                .map(customer -> Map.<String, Object>of(
                        "id", customer.getId(),
                        "customerId", customer.getCustomerId(),
                        "name", customer.getName(),
                        "riskLevel", customer.getRiskLevel(),
                        "churnProbability", customer.getChurnProbability(),
                        "monthlyCharges", customer.getMonthlyCharges()
                ))
                .collect(Collectors.toList());
    }

    public CustomerDto.AdvancedAnalyticsResponse getAdvancedAnalytics(String tenantId, LocalDate startDate, LocalDate endDate) {
        List<Customer> scopedCustomers = customerRepository.findByTenantId(tenantId).stream()
                .filter(customer -> withinRange(customer.getCreatedAt(), startDate, endDate))
                .collect(Collectors.toList());

        List<Map<String, Object>> churnByInternet = List.of(0, 1, 2).stream()
                .map(value -> {
                    List<Customer> matching = scopedCustomers.stream()
                            .filter(customer -> customer.getInternetService() == value)
                            .collect(Collectors.toList());
                    double avg = matching.stream().mapToDouble(Customer::getChurnProbability).average().orElse(0);
                    String service = switch (value) {
                        case 1 -> "Fiber optic";
                        case 2 -> "No Internet";
                        default -> "DSL";
                    };
                    return Map.<String, Object>of(
                            "service", service,
                            "avgChurnPct", round(avg),
                            "count", matching.size()
                    );
                })
                .collect(Collectors.toList());

        List<Map<String, Object>> contractTypeBreakdown = List.of(0, 1, 2).stream()
                .map(value -> {
                    List<Customer> matching = scopedCustomers.stream()
                            .filter(customer -> customer.getContract() == value)
                            .collect(Collectors.toList());
                    double avg = matching.stream().mapToDouble(Customer::getChurnProbability).average().orElse(0);
                    String contract = switch (value) {
                        case 1 -> "One year";
                        case 2 -> "Two year";
                        default -> "Month-to-month";
                    };
                    return Map.<String, Object>of(
                            "contract", contract,
                            "count", matching.size(),
                            "avgChurn", round(avg)
                    );
                })
                .collect(Collectors.toList());

        List<Map<String, Object>> tenureDistribution = List.of(
                bucket("0-12mo", scopedCustomers, 0, 12),
                bucket("12-24mo", scopedCustomers, 12, 24),
                bucket("24-48mo", scopedCustomers, 24, 48),
                bucket("48mo+", scopedCustomers, 48, Double.MAX_VALUE)
        );

        List<Map<String, Object>> revenueAtRisk = buildRevenueSeries(scopedCustomers);
        double avgTenure = scopedCustomers.stream().mapToDouble(Customer::getTenure).average().orElse(0);

        return CustomerDto.AdvancedAnalyticsResponse.builder()
                .churnByInternetService(churnByInternet)
                .contractTypeBreakdown(contractTypeBreakdown)
                .tenureDistribution(tenureDistribution)
                .revenueAtRisk(revenueAtRisk)
                .averageTenure(round(avgTenure))
                .build();
    }

    private List<Map<String, Object>> buildRevenueSeries(List<Customer> customers) {
        LocalDate now = LocalDate.now();
        List<YearMonth> months = new ArrayList<>();
        for (int i = 5; i >= 0; i--) {
            months.add(YearMonth.from(now.minusMonths(i)));
        }

        List<Map<String, Object>> series = new ArrayList<>();
        for (YearMonth month : months) {
            List<Customer> monthCustomers = customers.stream()
                    .filter(customer -> customer.getCreatedAt() != null && YearMonth.from(customer.getCreatedAt()).equals(month))
                    .collect(Collectors.toList());
            double totalRevenue = monthCustomers.stream().mapToDouble(Customer::getMonthlyCharges).sum();
            double atRiskRevenue = monthCustomers.stream()
                    .filter(customer -> "HIGH".equals(customer.getRiskLevel()))
                    .mapToDouble(Customer::getMonthlyCharges)
                    .sum();
            series.add(Map.of(
                    "month", month.getMonth().name().substring(0, 3),
                    "totalRevenue", round(totalRevenue),
                    "atRiskRevenue", round(atRiskRevenue)
            ));
        }
        return series;
    }

    private Map<String, Object> bucket(String label, List<Customer> customers, double minInclusive, double maxExclusive) {
        long count = customers.stream()
                .filter(customer -> customer.getTenure() >= minInclusive && customer.getTenure() < maxExclusive)
                .count();
        return Map.of("bucket", label, "count", count);
    }

    private boolean withinRange(LocalDateTime timestamp, LocalDate startDate, LocalDate endDate) {
        if (timestamp == null) return true;
        LocalDate date = timestamp.toLocalDate();
        boolean afterStart = startDate == null || !date.isBefore(startDate);
        boolean beforeEnd = endDate == null || !date.isAfter(endDate);
        return afterStart && beforeEnd;
    }

    @SuppressWarnings("unchecked")
    private Map<String, Object> callMlService(Map<String, Object> payload) {
        try {
            return mlWebClient.post()
                    .uri("/predict/single")
                    .bodyValue(payload)
                    .retrieve()
                    .bodyToMono(Map.class)
                    .block();
        } catch (Exception e) {
            return Map.of(
                    "churnProbability", 0.0,
                    "churnPrediction", false,
                    "riskLevel", "LOW",
                    "confidenceScore", 0.0,
                    "businessExplanation", "ML service unavailable",
                    "shapExplanation", List.of(),
                    "recommendations", List.of("ML service is currently unavailable.")
            );
        }
    }

    private Map<String, Object> buildMlPayload(double tenure, double monthlyCharges, double totalCharges, int contract, int internetService) {
        return Map.of(
                "tenure", tenure,
                "MonthlyCharges", monthlyCharges,
                "TotalCharges", totalCharges,
                "Contract", contract,
                "InternetService", internetService
        );
    }

    @SuppressWarnings("unchecked")
    private void applyPrediction(Customer customer, Map<String, Object> mlResult) {
        customer.setChurnProbability(toDouble(mlResult.get("churnProbability")));
        customer.setChurnPrediction(Boolean.TRUE.equals(mlResult.get("churnPrediction")));
        customer.setRiskLevel((String) mlResult.getOrDefault("riskLevel", "LOW"));
        customer.setConfidenceScore(toDouble(mlResult.get("confidenceScore")));
        customer.setBusinessExplanation((String) mlResult.getOrDefault("businessExplanation", ""));
        customer.setShapExplanation((List<Map<String, Object>>) mlResult.getOrDefault("shapExplanation", List.of()));
        customer.setRecommendations((List<String>) mlResult.getOrDefault("recommendations", List.of()));
        customer.setLastPredictedAt(LocalDateTime.now());
        appendPredictionHistory(customer);
    }

    private void appendPredictionHistory(Customer customer) {
        List<Customer.PredictionHistoryEntry> history = customer.getPredictionHistory() == null
                ? new ArrayList<>()
                : new ArrayList<>(customer.getPredictionHistory());
        history.add(new Customer.PredictionHistoryEntry(
                LocalDateTime.now(),
                customer.getChurnProbability(),
                customer.getRiskLevel(),
                MODEL_VERSION
        ));
        if (history.size() > 30) {
            history = history.subList(history.size() - 30, history.size());
        }
        customer.setPredictionHistory(history);
    }

    private void createAlertIfNeeded(Customer customer) {
        if ("HIGH".equals(customer.getRiskLevel())) {
            alertService.createHighRiskAlert(customer);
        }
    }

    private Customer requireCustomer(String id, String tenantId) {
        return customerRepository.findByIdAndTenantId(id, tenantId)
                .orElseThrow(() -> new RuntimeException("Customer not found"));
    }

    private String resolveCustomerId(String preferred) {
        return preferred != null && !preferred.isBlank()
                ? preferred
                : "CUST-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();
    }

    private double toDouble(Object val) {
        if (val == null) return 0.0;
        if (val instanceof Number number) return number.doubleValue();
        return 0.0;
    }

    private double round(double value) {
        return Math.round(value * 100.0) / 100.0;
    }

    private CustomerDto.Response toResponse(Customer customer) {
        DateTimeFormatter fmt = DateTimeFormatter.ISO_LOCAL_DATE_TIME;
        List<CustomerDto.PredictionHistoryItem> history = customer.getPredictionHistory() == null
                ? List.of()
                : customer.getPredictionHistory().stream()
                .sorted(Comparator.comparing(Customer.PredictionHistoryEntry::getTimestamp))
                .map(entry -> CustomerDto.PredictionHistoryItem.builder()
                        .timestamp(entry.getTimestamp() != null ? entry.getTimestamp().format(fmt) : null)
                        .churnProbability(entry.getChurnProbability())
                        .riskLevel(entry.getRiskLevel())
                        .modelVersion(entry.getModelVersion())
                        .build())
                .collect(Collectors.toList());

        return CustomerDto.Response.builder()
                .id(customer.getId())
                .customerId(customer.getCustomerId())
                .name(customer.getName())
                .email(customer.getEmail())
                .phone(customer.getPhone())
                .tenure(customer.getTenure())
                .monthlyCharges(customer.getMonthlyCharges())
                .totalCharges(customer.getTotalCharges())
                .contract(customer.getContract())
                .internetService(customer.getInternetService())
                .churnProbability(customer.getChurnProbability())
                .churnPrediction(customer.isChurnPrediction())
                .riskLevel(customer.getRiskLevel())
                .confidenceScore(customer.getConfidenceScore())
                .businessExplanation(customer.getBusinessExplanation())
                .shapExplanation(customer.getShapExplanation())
                .recommendations(customer.getRecommendations())
                .status(customer.getStatus())
                .createdAt(customer.getCreatedAt() != null ? customer.getCreatedAt().format(fmt) : null)
                .lastPredictedAt(customer.getLastPredictedAt() != null ? customer.getLastPredictedAt().format(fmt) : null)
                .predictionHistory(history)
                .build();
    }
}
