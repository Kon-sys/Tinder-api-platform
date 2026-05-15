package com.example.profileservice.Controller;

import com.example.profileservice.Dto.request.CreateProfileRequest;
import com.example.profileservice.Dto.request.ProfilePhotoRequest;
import com.example.profileservice.Dto.request.UpdateProfileRequest;
import com.example.profileservice.Dto.response.CardProfileResponse;
import com.example.profileservice.Dto.response.ProfileResponse;
import com.example.profileservice.Service.ProfileService;
import com.example.profileservice.Mapper.ProfileMapper;
import com.example.profileservice.Model.Profile;
import com.example.profileservice.Repository.ProfileRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/profile")
@RequiredArgsConstructor
public class ProfileController {

    private final ProfileService profileService;
    private final ProfileRepository profileRepository;
    private final ProfileMapper profileMapper;

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ProfileResponse> createProfile(
            @ModelAttribute CreateProfileRequest request,
            @RequestPart("avatar") MultipartFile avatar,
            @RequestHeader(value = "X-User-Id", required = false) Long headerUserId
    ) {
        if (request.getUserId() == null && headerUserId != null) {
            request.setUserId(headerUserId);
        }

        ProfileResponse response = profileService.createProfile(request, avatar);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/me")
    public ResponseEntity<ProfileResponse> getMyProfile(
            @RequestParam(name = "userId", required = false) Long queryUserId,
            @RequestHeader(value = "X-User-Id", required = false) Long headerUserId
    ) {
        Long userId = resolveUserId(queryUserId, headerUserId);
        ProfileResponse response = profileService.getProfileByUserId(userId, userId);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/{userId}")
    public ResponseEntity<ProfileResponse> getProfileByUserId(
            @PathVariable("userId") Long userId,
            @RequestParam(name = "currentUserId", required = false) Long currentUserId,
            @RequestHeader(value = "X-User-Id", required = false) Long headerUserId
    ) {
        Long resolvedCurrentUserId = currentUserId != null ? currentUserId : headerUserId;
        ProfileResponse response = profileService.getProfileByUserId(userId, resolvedCurrentUserId);
        return ResponseEntity.ok(response);
    }

    @PatchMapping("/{userId}")
    public ResponseEntity<ProfileResponse> updateProfile(
            @PathVariable("userId") Long userId,
            @RequestBody UpdateProfileRequest request
    ) {
        ProfileResponse response = profileService.updateProfile(userId, request);
        return ResponseEntity.ok(response);
    }

    @PatchMapping(
            value = "/{userId}/main-photo",
            consumes = MediaType.MULTIPART_FORM_DATA_VALUE
    )
    public ResponseEntity<ProfileResponse> updateMainPhoto(
            @PathVariable("userId") Long userId,
            @RequestPart("avatar") MultipartFile avatar
    ) {
        ProfileResponse response = profileService.updateMainPhoto(userId, avatar);
        return ResponseEntity.ok(response);
    }

    @DeleteMapping("/{userId}")
    public ResponseEntity<Void> deleteProfile(
            @PathVariable("userId") Long userId
    ) {
        profileService.deleteProfile(userId);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/swipe")
    public ResponseEntity<List<CardProfileResponse>> getSwipeProfiles(
            @RequestParam(name = "currentUserId", required = false) Long queryCurrentUserId,
            @RequestHeader(value = "X-User-Id", required = false) Long headerUserId,
            @RequestParam(name = "limit", defaultValue = "20") Integer limit
    ) {
        Long currentUserId = resolveUserId(queryCurrentUserId, headerUserId);
        List<CardProfileResponse> response = profileService.getSwipeProfiles(currentUserId, limit);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/liked-you")
    public ResponseEntity<List<CardProfileResponse>> getLikedYouProfilesForDev(
            @RequestParam(name = "currentUserId", required = false) Long queryCurrentUserId,
            @RequestHeader(value = "X-User-Id", required = false) Long headerUserId,
            @RequestParam(name = "limit", defaultValue = "20") Integer limit
    ) {
        Long currentUserId = resolveUserId(queryCurrentUserId, headerUserId);
        List<CardProfileResponse> response = profileService.getLikedYouProfilesForDev(currentUserId, limit);
        return ResponseEntity.ok(response);
    }


    @GetMapping("/internal/cards")
    public ResponseEntity<List<CardProfileResponse>> getInternalCards(
            @RequestParam(name = "excludeUserId", required = false) Long excludeUserId
    ) {
        List<CardProfileResponse> response = profileRepository.findAll()
                .stream()
                .filter(profile -> excludeUserId == null || !excludeUserId.equals(profile.getUserId()))
                .filter(profile -> profile.getStatus() == null || "ACTIVE".equalsIgnoreCase(profile.getStatus()))
                .map(profileMapper::toCardProfileResponse)
                .toList();
        return ResponseEntity.ok(response);
    }

    @GetMapping("/internal/cards/{userId}")
    public ResponseEntity<CardProfileResponse> getInternalCard(@PathVariable Long userId) {
        Profile profile = profileRepository.findByUserId(userId)
                .orElseThrow(() -> new IllegalArgumentException("Анкета не найдена"));
        return ResponseEntity.ok(profileMapper.toCardProfileResponse(profile));
    }


    @GetMapping("/internal/statistics")
    public ResponseEntity<Map<String, Object>> getInternalStatistics() {
        long total = profileRepository.count();
        long active = profileRepository.findAll().stream()
                .filter(profile -> profile.getStatus() == null || "ACTIVE".equalsIgnoreCase(profile.getStatus()))
                .count();
        return ResponseEntity.ok(Map.of("profiles", total, "activeProfiles", active));
    }

    @PostMapping(
            value = "/{userId}/photos",
            consumes = MediaType.MULTIPART_FORM_DATA_VALUE
    )
    public ResponseEntity<ProfileResponse> addProfilePhoto(
            @PathVariable("userId") Long userId,
            @RequestPart("photo") MultipartFile photo
    ) {
        ProfileResponse response = profileService.addProfilePhoto(userId, photo);
        return ResponseEntity.ok(response);
    }

    @PatchMapping("/{userId}/photos/main")
    public ResponseEntity<ProfileResponse> setMainPhoto(
            @PathVariable("userId") Long userId,
            @RequestBody ProfilePhotoRequest request
    ) {
        ProfileResponse response = profileService.setMainPhoto(userId, request.getPhotoUrl());
        return ResponseEntity.ok(response);
    }

    @DeleteMapping("/{userId}/photos")
    public ResponseEntity<ProfileResponse> deleteProfilePhoto(
            @PathVariable("userId") Long userId,
            @RequestBody ProfilePhotoRequest request
    ) {
        ProfileResponse response = profileService.deleteProfilePhoto(userId, request.getPhotoUrl());
        return ResponseEntity.ok(response);
    }

    private Long resolveUserId(Long queryUserId, Long headerUserId) {
        if (queryUserId != null) {
            return queryUserId;
        }
        if (headerUserId != null) {
            return headerUserId;
        }
        throw new IllegalArgumentException("userId обязателен");
    }
}
