package com.retention.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.reactive.function.client.WebClient;

import java.util.Map;

@RestController
@RequestMapping("/api/ml")
public class MlProxyController {

    private final WebClient mlWebClient;

    public MlProxyController(WebClient mlWebClient) {
        this.mlWebClient = mlWebClient;
    }

    @PostMapping("/chat")
    public ResponseEntity<Map> chat(@RequestBody Map<String, Object> body) {
        Map result = mlWebClient.post()
                .uri("/chat/")
                .bodyValue(body)
                .retrieve()
                .bodyToMono(Map.class)
                .block();
        return ResponseEntity.ok(result);
    }

    @PostMapping("/predict/single")
    public ResponseEntity<Map> predictSingle(@RequestBody Map<String, Object> body) {
        Map result = mlWebClient.post()
                .uri("/predict/single")
                .bodyValue(body)
                .retrieve()
                .bodyToMono(Map.class)
                .block();
        return ResponseEntity.ok(result);
    }
}
