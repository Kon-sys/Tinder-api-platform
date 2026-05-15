package com.example.recommendationservice.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.*;
import java.util.stream.Collectors;

@Service
public class RecommendationService {
    private final RestTemplate restTemplate;
    private final String profileServiceUrl;
    private final String swipeServiceUrl;

    public RecommendationService(RestTemplate restTemplate,
                                 @Value("${services.profile.url}") String profileServiceUrl,
                                 @Value("${services.swipe.url}") String swipeServiceUrl) {
        this.restTemplate = restTemplate;
        this.profileServiceUrl = profileServiceUrl;
        this.swipeServiceUrl = swipeServiceUrl;
    }

    public List<Map<String, Object>> getDeck(Long currentUserId, int limit) {
        if (currentUserId == null) throw new IllegalArgumentException("X-User-Id обязателен");
        int safeLimit = Math.max(1, Math.min(limit, 50));
        Map<String, Object> current = loadCurrentProfile(currentUserId);
        Set<Long> interactedIds = loadInteractedTargetIds(currentUserId);
        List<Map<String, Object>> candidates = loadCandidateCards(currentUserId);

        return candidates.stream()
                .filter(card -> asLong(card.get("userId")) != null)
                .filter(card -> !currentUserId.equals(asLong(card.get("userId"))))
                .filter(card -> !interactedIds.contains(asLong(card.get("userId"))))
                .sorted(Comparator.comparingInt((Map<String, Object> card) -> score(current, card)).reversed())
                .limit(safeLimit)
                .map(card -> enrich(card, score(current, card)))
                .collect(Collectors.toList());
    }

    private Map<String, Object> loadCurrentProfile(Long userId) {
        try {
            ResponseEntity<Map<String, Object>> response = restTemplate.exchange(profileServiceUrl + "/api/profile/internal/cards/" + userId, HttpMethod.GET, HttpEntity.EMPTY, new ParameterizedTypeReference<>() {});
            return response.getBody() == null ? Map.of() : response.getBody();
        } catch (Exception ex) {
            return Map.of("userId", userId);
        }
    }

    private List<Map<String, Object>> loadCandidateCards(Long userId) {
        try {
            ResponseEntity<List<Map<String, Object>>> response = restTemplate.exchange(profileServiceUrl + "/api/profile/internal/cards?excludeUserId=" + userId, HttpMethod.GET, HttpEntity.EMPTY, new ParameterizedTypeReference<>() {});
            return response.getBody() == null ? List.of() : response.getBody();
        } catch (Exception ex) {
            return List.of();
        }
    }

    private Set<Long> loadInteractedTargetIds(Long userId) {
        try {
            ResponseEntity<List<Long>> response = restTemplate.exchange(swipeServiceUrl + "/api/swipes/internal/users/" + userId + "/target-ids", HttpMethod.GET, HttpEntity.EMPTY, new ParameterizedTypeReference<>() {});
            return response.getBody() == null ? Set.of() : new HashSet<>(response.getBody());
        } catch (Exception ex) {
            return Set.of();
        }
    }

    private int score(Map<String, Object> current, Map<String, Object> candidate) {
        int score = 0;
        String currentLookingFor = normalize(current.get("lookingFor"));
        String currentGender = normalize(current.get("gender"));
        String candidateGender = normalize(candidate.get("gender"));
        String candidateLookingFor = normalize(candidate.get("lookingFor"));
        if (!currentLookingFor.isBlank() && currentLookingFor.equals(candidateGender)) score += 35;
        if (!candidateLookingFor.isBlank() && candidateLookingFor.equals(currentGender)) score += 20;
        if (normalize(current.get("country")).equals(normalize(candidate.get("country")))) score += 10;
        Set<String> currentInterests = stringSet(current.get("interests"));
        Set<String> candidateInterests = stringSet(candidate.get("interests"));
        for (String interest : candidateInterests) if (currentInterests.contains(interest)) score += 12;
        score += Math.min(15, Math.max(0, intValue(candidate.get("likesCount"))));
        return score;
    }

    private Map<String, Object> enrich(Map<String, Object> card, int score) {
        Map<String, Object> enriched = new LinkedHashMap<>(card);
        enriched.put("compatibilityScore", score);
        enriched.put("recommendationReason", score >= 40 ? "Много совпадений по интересам и параметрам поиска" : "Профиль подходит для просмотра");
        return enriched;
    }

    private Set<String> stringSet(Object value) {
        if (!(value instanceof Collection<?> collection)) return Set.of();
        return collection.stream().filter(Objects::nonNull).map(item -> item.toString().trim().toLowerCase(Locale.ROOT)).collect(Collectors.toSet());
    }

    private String normalize(Object value) {
        return value == null ? "" : value.toString().trim().toLowerCase(Locale.ROOT);
    }

    private int intValue(Object value) {
        if (value instanceof Number number) return number.intValue();
        if (value instanceof String string && !string.isBlank()) return Integer.parseInt(string);
        return 0;
    }

    private Long asLong(Object value) {
        if (value instanceof Number number) return number.longValue();
        if (value instanceof String string && !string.isBlank()) return Long.parseLong(string);
        return null;
    }
}
