package com.example.swipeservice.controller;

import com.example.swipeservice.dto.SwipeRequest;
import com.example.swipeservice.service.SwipeService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/swipes")
public class SwipeController {

    private final SwipeService swipeService;

    public SwipeController(SwipeService swipeService) {
        this.swipeService = swipeService;
    }

    @PostMapping
    public ResponseEntity<Map<String, Object>> swipe(
            @RequestHeader("X-User-Id") Long userId,
            @Valid @RequestBody SwipeRequest request
    ) {
        return ResponseEntity.ok(swipeService.swipe(userId, request));
    }

    @GetMapping("/liked-you")
    public ResponseEntity<List<Map<String, Object>>> likedYou(
            @RequestHeader("X-User-Id") Long userId,
            @RequestParam(value = "currentUserId", required = false) Long queryUserId
    ) {
        Long resolvedUserId = queryUserId != null ? queryUserId : userId;
        return ResponseEntity.ok(swipeService.getLikedYou(resolvedUserId));
    }

    @GetMapping("/internal/users/{userId}/target-ids")
    public ResponseEntity<List<Long>> interactedTargets(
            @PathVariable("userId") Long userId
    ) {
        return ResponseEntity.ok(swipeService.getInteractedTargetIds(userId));
    }

    @GetMapping("/internal/statistics")
    public ResponseEntity<Map<String, Object>> statistics() {
        return ResponseEntity.ok(swipeService.statistics());
    }
}