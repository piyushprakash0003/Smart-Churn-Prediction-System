package com.retention.controller;

import com.retention.repository.UserRepository;
import com.retention.service.ChatbotService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/chatbot")
public class ChatbotController {

    private final ChatbotService chatbotService;
    private final UserRepository userRepository;

    public ChatbotController(ChatbotService chatbotService, UserRepository userRepository) {
        this.chatbotService = chatbotService;
        this.userRepository = userRepository;
    }

    @PostMapping("/message")
    public ResponseEntity<Map<String, String>> message(
            @RequestBody ChatbotMessageRequest request,
            @AuthenticationPrincipal UserDetails user) {
        String tenantId = userRepository.findByEmail(user.getUsername())
                .map(found -> found.getId())
                .orElse("default");
        String reply = chatbotService.sendMessage(tenantId, request.getMessage(), request.getHistory());
        return ResponseEntity.ok(Map.of("reply", reply));
    }

    public static class ChatbotMessageRequest {
        private String message;
        private List<Map<String, String>> history;

        public String getMessage() { return message; }
        public void setMessage(String message) { this.message = message; }
        public List<Map<String, String>> getHistory() { return history; }
        public void setHistory(List<Map<String, String>> history) { this.history = history; }
    }
}
