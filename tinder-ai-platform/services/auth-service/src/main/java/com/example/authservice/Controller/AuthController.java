package com.example.authservice.Controller;

import com.example.authservice.Dto.request.LoginRequest;
import com.example.authservice.Dto.request.RefreshTokenRequest;
import com.example.authservice.Dto.request.RegisterRequest;
import com.example.authservice.Dto.response.AuthResponse;
import com.example.authservice.Service.AuthService;
import com.example.authservice.Model.AuthUser;
import com.example.authservice.Model.enums.AccountStatus;
import com.example.authservice.Repository.AuthUserRepository;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;
    private final AuthUserRepository authUserRepository;

    @PostMapping("/register")
    public ResponseEntity<AuthResponse> signUp(@Valid @RequestBody RegisterRequest request) {
        System.out.println("Произошел запрос к регистрации");
        return ResponseEntity.ok(authService.signUp(request));
    }

    @PostMapping("/login")
    public ResponseEntity<AuthResponse> signIn(@Valid @RequestBody LoginRequest request) {
        return ResponseEntity.ok(authService.signIn(request));
    }

    @PostMapping("/refresh")
    public ResponseEntity<AuthResponse> refresh(@Valid @RequestBody RefreshTokenRequest request) {
        return ResponseEntity.ok(authService.refresh(request));
    }

    @GetMapping("/me")
    public ResponseEntity<Map<String, Object>> me(
            @RequestHeader(value = "X-User-Id", required = false) Long userId,
            @RequestHeader(value = "X-User-Login", required = false) String login
    ) {
        AuthUser user = userId != null
                ? authUserRepository.findById(userId).orElse(null)
                : authUserRepository.findByLogin(login).orElse(null);
        if (user == null) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(toUserResponse(user));
    }


    @GetMapping("/internal/statistics")
    public ResponseEntity<Map<String, Object>> statistics() {
        return ResponseEntity.ok(Map.of("users", authUserRepository.count()));
    }

    private Map<String, Object> toUserResponse(AuthUser user) {
        Map<String, Object> response = new java.util.LinkedHashMap<>();
        response.put("id", user.getId());
        response.put("userId", user.getId());
        response.put("login", user.getLogin());
        response.put("email", user.getEmail());
        response.put("role", user.getRole().name());
        response.put("status", user.getStatus() == null ? "ACTIVE" : user.getStatus().name());
        return response;
    }

}