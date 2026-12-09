package com.retention.controller;

import com.retention.service.LocalizationService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/localization")
public class LocalizationController {

    private final LocalizationService localizationService;

    public LocalizationController(LocalizationService localizationService) {
        this.localizationService = localizationService;
    }

    @GetMapping("/countries")
    public ResponseEntity<List<Map<String, String>>> getCountries() {
        return ResponseEntity.ok(localizationService.getCountries());
    }

    @GetMapping("/regions/{countryCode}")
    public ResponseEntity<List<String>> getRegions(@PathVariable String countryCode) {
        return ResponseEntity.ok(localizationService.getRegions(countryCode));
    }

    @GetMapping("/languages")
    public ResponseEntity<Map<String, String>> getLanguages() {
        return ResponseEntity.ok(localizationService.getLanguages());
    }

    @PostMapping("/detect-location")
    public ResponseEntity<Map<String, Object>> detectLocation(@RequestParam(required = false) String ipAddress) {
        return ResponseEntity.ok(localizationService.detectLocation(ipAddress));
    }
}