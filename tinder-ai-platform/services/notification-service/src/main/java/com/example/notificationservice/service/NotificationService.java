package com.example.notificationservice.service;

import com.example.notificationservice.dto.CreateNotificationRequest;
import com.example.notificationservice.model.UserNotification;
import com.example.notificationservice.repository.UserNotificationRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
public class NotificationService {
    private final UserNotificationRepository repository;

    public NotificationService(UserNotificationRepository repository) { this.repository = repository; }

    @Transactional
    public Map<String, Object> create(CreateNotificationRequest request) {
        UserNotification notification = repository.save(new UserNotification(request.getUserId(), request.getType(), request.getTitle(), request.getMessage()));
        return toResponse(notification);
    }

    public List<Map<String, Object>> getForUser(Long userId) {
        if (userId == null) return List.of(systemNotification());
        List<Map<String, Object>> items = repository.findAllByUserIdOrderByCreatedAtDesc(userId).stream().map(this::toResponse).toList();
        if (items.isEmpty()) return List.of(systemNotification());
        return items;
    }

    @Transactional
    public Map<String, Object> markRead(Long userId, Long id) {
        UserNotification notification = repository.findById(id).orElseThrow(() -> new IllegalArgumentException("Уведомление не найдено"));
        if (userId != null && !userId.equals(notification.getUserId())) throw new IllegalArgumentException("Нет доступа к уведомлению");
        notification.setRead(true);
        return toResponse(repository.save(notification));
    }

    private Map<String, Object> systemNotification() {
        Map<String, Object> map = new LinkedHashMap<>();
        map.put("id", 0L);
        map.put("type", "SYSTEM");
        map.put("title", "Добро пожаловать в Link");
        map.put("message", "Заполните профиль, просматривайте анкеты и начинайте общение после совпадений.");
        map.put("read", false);
        return map;
    }

    private Map<String, Object> toResponse(UserNotification notification) {
        Map<String, Object> map = new LinkedHashMap<>();
        map.put("id", notification.getId());
        map.put("userId", notification.getUserId());
        map.put("type", notification.getType());
        map.put("title", notification.getTitle());
        map.put("message", notification.getMessage());
        map.put("read", notification.getRead());
        map.put("createdAt", notification.getCreatedAt());
        return map;
    }
}
