package com.example.profileservice.Controller;

import com.example.profileservice.Dto.response.ProfileResponse;
import com.example.profileservice.Mapper.ProfileMapper;
import com.example.profileservice.Model.Profile;
import com.example.profileservice.Repository.ProfileRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin/profiles")
@RequiredArgsConstructor
public class AdminProfileController {
    private final ProfileRepository profileRepository;
    private final ProfileMapper profileMapper;

    @GetMapping
    public ResponseEntity<List<ProfileResponse>> getProfiles() {
        return ResponseEntity.ok(profileRepository.findAll().stream()
                .map(profile -> profileMapper.toProfileResponse(profile, null))
                .toList());
    }

    @PatchMapping("/{userId}/status")
    public ResponseEntity<ProfileResponse> updateStatus(@PathVariable Long userId, @RequestBody Map<String, String> request) {
        Profile profile = profileRepository.findByUserId(userId)
                .orElseThrow(() -> new IllegalArgumentException("Анкета не найдена"));
        String status = request == null ? null : request.get("status");
        profile.setStatus(status == null || status.isBlank() ? "ACTIVE" : status.trim().toUpperCase());
        return ResponseEntity.ok(profileMapper.toProfileResponse(profileRepository.save(profile), null));
    }
}
