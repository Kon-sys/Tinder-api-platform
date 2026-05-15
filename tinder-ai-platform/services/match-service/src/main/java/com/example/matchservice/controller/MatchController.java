package com.example.matchservice.controller;

import com.example.matchservice.dto.CreateMatchRequest;
import com.example.matchservice.service.MatchService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
public class MatchController {
    private final MatchService matchService;

    public MatchController(MatchService matchService) {
        this.matchService = matchService;
    }

    @GetMapping("/api/matches")
    public ResponseEntity<List<Map<String, Object>>> getMatches(@RequestHeader(value = "X-User-Id", required = false) Long userId) {
        return ResponseEntity.ok(matchService.getUserMatches(userId));
    }

    @PostMapping("/api/internal/matches")
    public ResponseEntity<Map<String, Object>> createInternal(@Valid @RequestBody CreateMatchRequest request) {
        return ResponseEntity.ok(matchService.createOrGet(request));
    }

    @GetMapping("/api/internal/matches/statistics")
    public ResponseEntity<Map<String, Object>> statistics() {
        return ResponseEntity.ok(matchService.statistics());
    }
}
