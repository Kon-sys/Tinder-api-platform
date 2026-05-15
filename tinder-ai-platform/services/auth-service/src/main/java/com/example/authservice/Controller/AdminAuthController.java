package com.example.authservice.Controller;

import com.example.authservice.Model.AuthUser;
import com.example.authservice.Model.enums.AccountStatus;
import com.example.authservice.Model.enums.Role;
import com.example.authservice.Repository.AuthUserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin/users")
@RequiredArgsConstructor
public class AdminAuthController {

    private final AuthUserRepository authUserRepository;

    @GetMapping
    public ResponseEntity<List<Map<String, Object>>> getUsers() {
        return ResponseEntity.ok(
                authUserRepository.findAll()
                        .stream()
                        .map(this::toUserResponse)
                        .toList()
        );
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<Map<String, Object>> updateStatus(
            @RequestHeader(value = "X-User-Id", required = false) Long currentAdminId,
            @PathVariable("id") Long id,
            @RequestBody Map<String, String> request
    ) {
        if (currentAdminId != null && currentAdminId.equals(id)) {
            throw new IllegalArgumentException("Нельзя изменить статус собственной учетной записи");
        }

        AuthUser user = authUserRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Пользователь не найден"));

        String statusValue = request == null ? null : request.get("status");

        AccountStatus status = statusValue == null || statusValue.isBlank()
                ? AccountStatus.ACTIVE
                : AccountStatus.valueOf(statusValue.trim().toUpperCase());

        user.setStatus(status);

        return ResponseEntity.ok(toUserResponse(authUserRepository.save(user)));
    }

    @PatchMapping("/{id}/role")
    public ResponseEntity<Map<String, Object>> updateRole(
            @RequestHeader(value = "X-User-Id", required = false) Long currentAdminId,
            @PathVariable("id") Long id,
            @RequestBody Map<String, String> request
    ) {
        if (currentAdminId != null && currentAdminId.equals(id)) {
            throw new IllegalArgumentException("Нельзя изменить роль собственной учетной записи");
        }

        AuthUser user = authUserRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Пользователь не найден"));

        String roleValue = request == null ? null : request.get("role");

        if (roleValue == null || roleValue.isBlank()) {
            throw new IllegalArgumentException("Роль обязательна");
        }

        Role role = Role.valueOf(roleValue.trim().toUpperCase());
        user.setRole(role);

        return ResponseEntity.ok(toUserResponse(authUserRepository.save(user)));
    }

    private Map<String, Object> toUserResponse(AuthUser user) {
        Map<String, Object> response = new LinkedHashMap<>();

        response.put("id", user.getId());
        response.put("userId", user.getId());
        response.put("login", user.getLogin());
        response.put("email", user.getEmail());
        response.put("role", user.getRole() == null ? "ROLE_USER" : user.getRole().name());
        response.put("status", user.getStatus() == null ? "ACTIVE" : user.getStatus().name());
        response.put("createdAt", user.getCreatedAt() == null ? null : user.getCreatedAt().toString());

        return response;
    }
}