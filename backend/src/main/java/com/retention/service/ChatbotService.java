package com.retention.service;

import com.retention.dto.CustomerDto;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class ChatbotService {

    private final CustomerService customerService;
    private final WebClient anthropicWebClient;

    @Value("${anthropic.api.key:}")
    private String anthropicApiKey;

    public ChatbotService(CustomerService customerService) {
        this.customerService = customerService;
        this.anthropicWebClient = WebClient.builder()
                .baseUrl("https://api.anthropic.com/v1")
                .defaultHeader(HttpHeaders.CONTENT_TYPE, MediaType.APPLICATION_JSON_VALUE)
                .build();
    }

    @SuppressWarnings("unchecked")
    public String sendMessage(String tenantId, String message, List<Map<String, String>> history) {
        CustomerDto.DashboardStats stats = customerService.getDashboardStats(tenantId);
        List<Map<String, Object>> highRiskCustomers = customerService.getTopHighRiskCustomers(tenantId, 5);

        Map<String, Object> businessContext = new LinkedHashMap<>();
        businessContext.put("dashboardStats", Map.of(
                "totalCustomers", stats.getTotalCustomers(),
                "highRiskCount", stats.getHighRiskCount(),
                "revenueAtRisk", stats.getRevenueAtRisk(),
                "avgChurnProbability", stats.getAvgChurnProbability(),
                "monthlyChurnRate", stats.getMonthlyChurnRate()
        ));
        businessContext.put("topHighRiskCustomers", highRiskCustomers);

        if (anthropicApiKey == null || anthropicApiKey.isBlank()) {
            return fallbackResponse(message, stats, highRiskCustomers);
        }

        List<Map<String, Object>> messages = history == null || history.isEmpty()
                ? List.of(Map.of("role", "user", "content", message))
                : history.stream()
                .map(entry -> Map.<String, Object>of(
                        "role", "assistant".equals(entry.get("role")) ? "assistant" : "user",
                        "content", entry.getOrDefault("content", "")
                ))
                .collect(Collectors.toList());

        String systemPrompt = "You are RetainAI's intelligent assistant. You help customer success teams understand and reduce churn. "
                + "Here is the current state of the business: " + businessContext
                + ". Answer questions about customers, churn risk, and recommended actions. Be concise and actionable.";

        Map<String, Object> payload = Map.of(
                "model", "claude-sonnet-4-20250514",
                "max_tokens", 700,
                "system", systemPrompt,
                "messages", messages
        );

        try {
            Map<String, Object> response = anthropicWebClient.post()
                    .uri("/messages")
                    .header("x-api-key", anthropicApiKey)
                    .header("anthropic-version", "2023-06-01")
                    .bodyValue(payload)
                    .retrieve()
                    .bodyToMono(Map.class)
                    .block();

            List<Map<String, Object>> content = (List<Map<String, Object>>) response.get("content");
            if (content != null && !content.isEmpty()) {
                Object text = content.get(0).get("text");
                if (text != null) {
                    return text.toString();
                }
            }
        } catch (Exception ignored) {
        }

        return fallbackResponse(message, stats, highRiskCustomers);
    }

    private String fallbackResponse(String message, CustomerDto.DashboardStats stats, List<Map<String, Object>> highRiskCustomers) {
        String topCustomer = highRiskCustomers.isEmpty()
                ? "No high-risk customers yet."
                : "Top at-risk customer: " + highRiskCustomers.get(0).get("name")
                + " (" + highRiskCustomers.get(0).get("churnProbability") + "% churn risk).";

        return "Current business snapshot: " + stats.getTotalCustomers() + " customers, "
                + stats.getHighRiskCount() + " high risk, revenue at risk "
                + String.format("$%.2f", stats.getRevenueAtRisk()) + ". "
                + topCustomer + " Recommended focus: prioritize month-to-month customers with high monthly charges. "
                + "Question received: \"" + message + "\".";
    }
}
