package com.example.recommendationservice.controller;

import com.example.recommendationservice.service.RecommendationService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
public class RecommendationController {
    private final RecommendationService recommendationService;

    public RecommendationController(RecommendationService recommendationService) { this.recommendationService = recommendationService; }

    @GetMapping({"/api/recommendations", "/api/feed"})
    public ResponseEntity<List<Map<String, Object>>> getRecommendations(@RequestHeader(value = "X-User-Id", required = false) Long userId,
                                                                         @RequestParam(value = "currentUserId", required = false) Long queryUserId,
                                                                         @RequestParam(value = "limit", defaultValue = "30") int limit) {
        return ResponseEntity.ok(recommendationService.getDeck(queryUserId != null ? queryUserId : userId, limit));
    }
}
