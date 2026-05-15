package com.example.authservice.Dto.response;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class AuthResponse {
    private String accessToken;
    private String refreshToken;
    private String tokenType;
    private String login;
    private String email;
    private String role;
    private String status;
    private Long userId;
}
