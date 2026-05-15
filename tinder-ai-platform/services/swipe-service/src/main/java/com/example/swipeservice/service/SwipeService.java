package com.example.swipeservice.service;

import com.example.swipeservice.dto.SwipeRequest;
import com.example.swipeservice.model.SwipeAction;
import com.example.swipeservice.model.SwipeType;
import com.example.swipeservice.repository.SwipeActionRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.client.RestTemplate;

import java.util.*;

@Service
public class SwipeService {
    private final SwipeActionRepository repository;
    private final RestTemplate restTemplate;
    private final String matchServiceUrl;
    private final String profileServiceUrl;

    public SwipeService(SwipeActionRepository repository, RestTemplate restTemplate,
                        @Value("${services.match.url}") String matchServiceUrl,
                        @Value("${services.profile.url}") String profileServiceUrl) {
        this.repository = repository;
        this.restTemplate = restTemplate;
        this.matchServiceUrl = matchServiceUrl;
        this.profileServiceUrl = profileServiceUrl;
    }

    @Transactional
    public Map<String, Object> swipe(Long actorUserId, SwipeRequest request) {
        if (actorUserId == null) throw new IllegalArgumentException("X-User-Id обязателен");
        if (request == null || request.getTargetUserId() == null) throw new IllegalArgumentException("targetUserId обязателен");
        if (actorUserId.equals(request.getTargetUserId())) throw new IllegalArgumentException("Нельзя свайпнуть собственную анкету");

        SwipeType type = parseType(request.getSwipeType());
        SwipeAction action = repository.findByActorUserIdAndTargetUserId(actorUserId, request.getTargetUserId())
                .orElseGet(() -> new SwipeAction(actorUserId, request.getTargetUserId(), type));
        action.setType(type);
        SwipeAction saved = repository.save(action);

        boolean matched = false;
        Long matchId = null;
        Long chatId = null;
        if (type == SwipeType.LIKE && repository.existsByActorUserIdAndTargetUserIdAndType(request.getTargetUserId(), actorUserId, SwipeType.LIKE)) {
            Map<String, Object> matchResponse = createMatch(actorUserId, request.getTargetUserId());
            matched = Boolean.TRUE.equals(matchResponse.get("matched"));
            matchId = asLong(matchResponse.get("matchId"));
            chatId = asLong(matchResponse.get("chatId"));
        }

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("success", true);
        response.put("id", saved.getId());
        response.put("actorUserId", actorUserId);
        response.put("targetUserId", request.getTargetUserId());
        response.put("swipeType", type.name());
        response.put("matched", matched);
        response.put("matchId", matchId);
        response.put("chatId", chatId);
        response.put("createdAt", saved.getCreatedAt());
        return response;
    }

    public List<Long> getInteractedTargetIds(Long userId) {
        if (userId == null) return List.of();
        return repository.findAllByActorUserId(userId).stream().map(SwipeAction::getTargetUserId).distinct().toList();
    }

    public List<Map<String, Object>> getLikedYou(Long userId) {
        if (userId == null) return List.of();
        List<Long> users = repository.findAllByTargetUserIdAndType(userId, SwipeType.LIKE).stream()
                .map(SwipeAction::getActorUserId)
                .filter(actor -> !repository.existsByActorUserIdAndTargetUserIdAndType(userId, actor, SwipeType.LIKE))
                .distinct()
                .toList();

        List<Map<String, Object>> result = new ArrayList<>();
        for (Long actorId : users) {
            try {
                ResponseEntity<Map<String, Object>> response = restTemplate.exchange(
                        profileServiceUrl + "/api/profile/internal/cards/" + actorId,
                        HttpMethod.GET,
                        HttpEntity.EMPTY,
                        new ParameterizedTypeReference<>() {}
                );
                if (response.getBody() != null) result.add(response.getBody());
            } catch (Exception ignored) {
            }
        }
        return result;
    }

    public Map<String, Object> statistics() {
        return Map.of(
                "totalSwipes", repository.count(),
                "likes", repository.countByType(SwipeType.LIKE),
                "passes", repository.countByType(SwipeType.PASS)
        );
    }

    private Map<String, Object> createMatch(Long firstUserId, Long secondUserId) {
        try {
            Map<String, Object> body = new LinkedHashMap<>();
            body.put("firstUserId", firstUserId);
            body.put("secondUserId", secondUserId);
            ResponseEntity<Map<String, Object>> response = restTemplate.exchange(
                    matchServiceUrl + "/api/internal/matches",
                    HttpMethod.POST,
                    new HttpEntity<>(body),
                    new ParameterizedTypeReference<>() {}
            );
            return response.getBody() == null ? Map.of("matched", false) : response.getBody();
        } catch (Exception ex) {
            Map<String, Object> fallback = new LinkedHashMap<>();
            fallback.put("matched", true);
            fallback.put("matchError", ex.getMessage());
            return fallback;
        }
    }

    private SwipeType parseType(String value) {
        if (value == null || value.isBlank()) return SwipeType.LIKE;
        String normalized = value.trim().toUpperCase(Locale.ROOT);
        if ("DISLIKE".equals(normalized) || "SKIP".equals(normalized)) return SwipeType.PASS;
        return SwipeType.valueOf(normalized);
    }

    private Long asLong(Object value) {
        if (value instanceof Number number) return number.longValue();
        if (value instanceof String string && !string.isBlank()) return Long.parseLong(string);
        return null;
    }
}
