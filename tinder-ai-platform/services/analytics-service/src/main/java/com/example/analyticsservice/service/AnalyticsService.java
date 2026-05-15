package com.example.analyticsservice.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.time.LocalDate;
import java.util.LinkedHashMap;
import java.util.Map;

@Service
public class AnalyticsService {
    private final RestTemplate restTemplate;
    private final String authServiceUrl;
    private final String profileServiceUrl;
    private final String swipeServiceUrl;
    private final String matchServiceUrl;
    private final String chatServiceUrl;

    public AnalyticsService(RestTemplate restTemplate,
                            @Value("${services.auth.url}") String authServiceUrl,
                            @Value("${services.profile.url}") String profileServiceUrl,
                            @Value("${services.swipe.url}") String swipeServiceUrl,
                            @Value("${services.match.url}") String matchServiceUrl,
                            @Value("${services.chat.url}") String chatServiceUrl) {
        this.restTemplate = restTemplate;
        this.authServiceUrl = authServiceUrl;
        this.profileServiceUrl = profileServiceUrl;
        this.swipeServiceUrl = swipeServiceUrl;
        this.matchServiceUrl = matchServiceUrl;
        this.chatServiceUrl = chatServiceUrl;
    }

    public Map<String, Object> overview() {
        Map<String, Object> result = new LinkedHashMap<>();
        result.putAll(fetch(authServiceUrl + "/api/auth/internal/statistics"));
        result.putAll(fetch(profileServiceUrl + "/api/profile/internal/statistics"));
        result.putAll(fetch(swipeServiceUrl + "/api/swipes/internal/statistics"));
        result.putAll(fetch(matchServiceUrl + "/api/internal/matches/statistics"));
        result.putAll(fetch(chatServiceUrl + "/api/internal/chats/statistics"));
        result.putIfAbsent("users", 0);
        result.putIfAbsent("profiles", 0);
        result.putIfAbsent("likes", 0);
        result.putIfAbsent("matches", 0);
        result.putIfAbsent("messages", 0);
        return result;
    }

    public Map<String, Object> activity(String periodStart, String periodEnd) {
        Map<String, Object> result = new LinkedHashMap<>(overview());
        result.put("periodStart", periodStart == null ? LocalDate.now().minusDays(30).toString() : periodStart);
        result.put("periodEnd", periodEnd == null ? LocalDate.now().toString() : periodEnd);
        result.put("activityNote", "Данные собраны из микросервисов без Redis и внешнего хранилища.");
        return result;
    }

    public Map<String, Object> report(Map<String, Object> request) {
        String type = request == null || request.get("reportType") == null ? "OVERVIEW" : request.get("reportType").toString();
        Map<String, Object> result = new LinkedHashMap<>(overview());
        result.put("reportType", type);
        result.put("periodStart", request == null ? LocalDate.now().minusDays(30).toString() : String.valueOf(request.getOrDefault("periodStart", LocalDate.now().minusDays(30).toString())));
        result.put("periodEnd", request == null ? LocalDate.now().toString() : String.valueOf(request.getOrDefault("periodEnd", LocalDate.now().toString())));
        result.put("fileName", "report-" + type.toLowerCase() + ".json");
        result.put("downloadUrl", null);
        return result;
    }

    private Map<String, Object> fetch(String url) {
        try {
            ResponseEntity<Map<String, Object>> response = restTemplate.exchange(url, HttpMethod.GET, HttpEntity.EMPTY, new ParameterizedTypeReference<>() {});
            return response.getBody() == null ? Map.of() : response.getBody();
        } catch (Exception ex) {
            return Map.of();
        }
    }
}
