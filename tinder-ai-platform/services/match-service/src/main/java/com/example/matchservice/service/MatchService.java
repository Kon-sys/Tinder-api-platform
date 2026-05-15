package com.example.matchservice.service;

import com.example.matchservice.dto.CreateMatchRequest;
import com.example.matchservice.model.MatchRecord;
import com.example.matchservice.repository.MatchRecordRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.client.RestTemplate;

import java.util.*;

@Service
public class MatchService {
    private final MatchRecordRepository repository;
    private final RestTemplate restTemplate;
    private final String chatServiceUrl;
    private final String profileServiceUrl;
    private final String notificationServiceUrl;

    public MatchService(MatchRecordRepository repository, RestTemplate restTemplate,
                        @Value("${services.chat.url}") String chatServiceUrl,
                        @Value("${services.profile.url}") String profileServiceUrl,
                        @Value("${services.notification.url}") String notificationServiceUrl) {
        this.repository = repository;
        this.restTemplate = restTemplate;
        this.chatServiceUrl = chatServiceUrl;
        this.profileServiceUrl = profileServiceUrl;
        this.notificationServiceUrl = notificationServiceUrl;
    }

    @Transactional
    public Map<String, Object> createOrGet(CreateMatchRequest request) {
        if (request.getFirstUserId().equals(request.getSecondUserId())) throw new IllegalArgumentException("Нельзя создать совпадение с самим собой");
        Long low = Math.min(request.getFirstUserId(), request.getSecondUserId());
        Long high = Math.max(request.getFirstUserId(), request.getSecondUserId());
        MatchRecord match = repository.findByUserLowIdAndUserHighId(low, high).orElseGet(() -> repository.save(new MatchRecord(low, high)));
        if (match.getChatId() == null) {
            Long chatId = createChat(match.getId(), match.getUserLowId(), match.getUserHighId());
            match.setChatId(chatId);
            match = repository.save(match);
            createMatchNotifications(match.getUserLowId(), match.getUserHighId());
        }
        return toResponse(match, null);
    }

    public List<Map<String, Object>> getUserMatches(Long userId) {
        if (userId == null) return List.of();
        return repository.findAllByUserLowIdOrUserHighId(userId, userId).stream()
                .map(match -> toResponse(match, userId))
                .toList();
    }

    public Map<String, Object> statistics() {
        return Map.of("matches", repository.count());
    }

    private Map<String, Object> toResponse(MatchRecord match, Long currentUserId) {
        Long opponentId = currentUserId == null ? null : (currentUserId.equals(match.getUserLowId()) ? match.getUserHighId() : match.getUserLowId());
        Map<String, Object> response = new LinkedHashMap<>();
        response.put("matched", true);
        response.put("matchId", match.getId());
        response.put("id", match.getId());
        response.put("chatId", match.getChatId());
        response.put("userLowId", match.getUserLowId());
        response.put("userHighId", match.getUserHighId());
        response.put("opponentUserId", opponentId);
        response.put("createdAt", match.getCreatedAt());
        if (opponentId != null) response.put("opponent", loadProfile(opponentId));
        return response;
    }

    private Long createChat(Long matchId, Long firstUserId, Long secondUserId) {
        try {
            Map<String, Object> body = new LinkedHashMap<>();
            body.put("matchId", matchId);
            body.put("firstUserId", firstUserId);
            body.put("secondUserId", secondUserId);
            ResponseEntity<Map<String, Object>> response = restTemplate.exchange(
                    chatServiceUrl + "/api/internal/chats",
                    HttpMethod.POST,
                    new HttpEntity<>(body),
                    new ParameterizedTypeReference<>() {}
            );
            Object chatId = response.getBody() == null ? null : response.getBody().get("id");
            if (chatId instanceof Number number) return number.longValue();
            if (chatId instanceof String string && !string.isBlank()) return Long.parseLong(string);
        } catch (Exception ignored) {
        }
        return null;
    }

    private Map<String, Object> loadProfile(Long userId) {
        try {
            ResponseEntity<Map<String, Object>> response = restTemplate.exchange(
                    profileServiceUrl + "/api/profile/internal/cards/" + userId,
                    HttpMethod.GET,
                    HttpEntity.EMPTY,
                    new ParameterizedTypeReference<>() {}
            );
            return response.getBody() == null ? Map.of("userId", userId) : response.getBody();
        } catch (Exception ex) {
            return Map.of("userId", userId);
        }
    }

    private void createMatchNotifications(Long firstUserId, Long secondUserId) {
        createNotification(firstUserId, "MATCH", "Новое совпадение", "У вас появилось новое взаимное совпадение.");
        createNotification(secondUserId, "MATCH", "Новое совпадение", "У вас появилось новое взаимное совпадение.");
    }

    private void createNotification(Long userId, String type, String title, String message) {
        try {
            Map<String, Object> body = new LinkedHashMap<>();
            body.put("userId", userId);
            body.put("type", type);
            body.put("title", title);
            body.put("message", message);
            restTemplate.postForEntity(notificationServiceUrl + "/api/internal/notifications", body, Map.class);
        } catch (Exception ignored) {
        }
    }
}
