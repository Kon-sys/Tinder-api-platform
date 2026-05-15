package com.example.notificationservice.controller;

import com.example.notificationservice.dto.CreateNotificationRequest;
import com.example.notificationservice.service.NotificationService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
public class NotificationController {
    private final NotificationService notificationService;

    public NotificationController(NotificationService notificationService) { this.notificationService = notificationService; }

    @GetMapping("/api/notifications")
    public ResponseEntity<List<Map<String, Object>>> getNotifications(@RequestHeader(value = "X-User-Id", required = false) Long userId) {
        return ResponseEntity.ok(notificationService.getForUser(userId));
    }

    @PatchMapping("/api/notifications/{id}/read")
    public ResponseEntity<Map<String, Object>> markRead(@RequestHeader(value = "X-User-Id", required = false) Long userId, @PathVariable Long id) {
        return ResponseEntity.ok(notificationService.markRead(userId, id));
    }

    @PostMapping("/api/internal/notifications")
    public ResponseEntity<Map<String, Object>> createInternal(@Valid @RequestBody CreateNotificationRequest request) {
        return ResponseEntity.ok(notificationService.create(request));
    }
}
