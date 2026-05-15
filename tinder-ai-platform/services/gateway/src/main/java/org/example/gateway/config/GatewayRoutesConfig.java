package org.example.gateway.config;

import org.springframework.cloud.gateway.route.RouteLocator;
import org.springframework.cloud.gateway.route.builder.RouteLocatorBuilder;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class GatewayRoutesConfig {

    @Bean
    public RouteLocator customRouteLocator(RouteLocatorBuilder builder) {
        return builder.routes()
                .route("auth-service", r -> r
                        .path("/api/auth", "/api/auth/**")
                        .uri("http://localhost:8081"))

                .route("admin-users", r -> r
                        .path("/api/admin/users", "/api/admin/users/**")
                        .uri("http://localhost:8081"))

                .route("profile-service", r -> r
                        .path("/api/profile", "/api/profile/**", "/api/profiles", "/api/profiles/**")
                        .uri("http://localhost:8082"))

                .route("admin-profiles", r -> r
                        .path("/api/admin/profiles", "/api/admin/profiles/**")
                        .uri("http://localhost:8082"))

                .route("media-service-api", r -> r
                        .path("/api/media", "/api/media/**")
                        .uri("http://localhost:8083"))

                .route("media-service-uploads", r -> r
                        .path("/uploads", "/uploads/**")
                        .uri("http://localhost:8083"))

                .route("swipe-service", r -> r
                        .path("/api/swipes", "/api/swipes/**")
                        .uri("http://localhost:8084"))

                .route("match-service", r -> r
                        .path("/api/matches", "/api/matches/**")
                        .uri("http://localhost:8085"))

                .route("notification-service", r -> r
                        .path("/api/notifications", "/api/notifications/**")
                        .uri("http://localhost:8086"))

                .route("analytics-service", r -> r
                        .path(
                                "/api/admin/analytics",
                                "/api/admin/analytics/**",
                                "/api/admin/reports",
                                "/api/admin/reports/**",
                                "/api/admin/statistics",
                                "/api/admin/statistics/**"
                        )
                        .uri("http://localhost:8087"))

                .route("chat-service", r -> r
                        .path("/api/chats", "/api/chats/**")
                        .uri("http://localhost:8088"))

                .route("recommendation-service", r -> r
                        .path("/api/recommendations", "/api/recommendations/**", "/api/feed", "/api/feed/**")
                        .uri("http://localhost:8089"))

                .build();
    }
}