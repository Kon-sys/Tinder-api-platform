package com.example.analyticsservice.controller;

import com.example.analyticsservice.service.AnalyticsService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/admin")
public class AdminAnalyticsController {
    private final AnalyticsService analyticsService;

    public AdminAnalyticsController(AnalyticsService analyticsService) { this.analyticsService = analyticsService; }

    @GetMapping({"/analytics/overview", "/statistics"})
    public ResponseEntity<Map<String, Object>> overview() {
        return ResponseEntity.ok(analyticsService.overview());
    }

    @GetMapping("/analytics/activity")
    public ResponseEntity<Map<String, Object>> activity(@RequestParam(value = "periodStart", required = false) String periodStart,
                                                        @RequestParam(value = "periodEnd", required = false) String periodEnd) {
        return ResponseEntity.ok(analyticsService.activity(periodStart, periodEnd));
    }

    @PostMapping("/reports")
    public ResponseEntity<Map<String, Object>> createReport(@RequestBody(required = false) Map<String, Object> request) {
        return ResponseEntity.ok(analyticsService.report(request));
    }

    @GetMapping("/reports")
    public ResponseEntity<Map<String, Object>> getReport() {
        return ResponseEntity.ok(analyticsService.report(Map.of()));
    }
}
