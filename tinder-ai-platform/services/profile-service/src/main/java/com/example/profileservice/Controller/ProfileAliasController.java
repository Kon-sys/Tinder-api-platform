package com.example.profileservice.Controller;

import com.example.profileservice.Dto.response.ProfileResponse;
import com.example.profileservice.Service.ProfileService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/profiles")
@RequiredArgsConstructor
public class ProfileAliasController {
    private final ProfileService profileService;

    @GetMapping("/me")
    public ResponseEntity<ProfileResponse> getMyProfile(@RequestParam(name = "userId", required = false) Long queryUserId,
                                                        @RequestHeader(value = "X-User-Id", required = false) Long headerUserId) {
        Long userId = queryUserId != null ? queryUserId : headerUserId;
        if (userId == null) throw new IllegalArgumentException("userId обязателен");
        return ResponseEntity.ok(profileService.getProfileByUserId(userId, userId));
    }

    @GetMapping("/{userId}")
    public ResponseEntity<ProfileResponse> getProfile(@PathVariable Long userId,
                                                      @RequestParam(name = "currentUserId", required = false) Long currentUserId,
                                                      @RequestHeader(value = "X-User-Id", required = false) Long headerUserId) {
        return ResponseEntity.ok(profileService.getProfileByUserId(userId, currentUserId != null ? currentUserId : headerUserId));
    }
}
