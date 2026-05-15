package com.example.profileservice.Service.impl;

import java.util.ArrayList;
import com.example.profileservice.Dto.request.CreateProfileRequest;
import com.example.profileservice.Dto.request.UpdateProfileRequest;
import com.example.profileservice.Dto.response.CardProfileResponse;
import com.example.profileservice.Dto.response.ProfileResponse;
import com.example.profileservice.Exception.ProfileAlreadyExistsException;
import com.example.profileservice.Exception.ProfileNotFoundException;
import com.example.profileservice.Mapper.ProfileMapper;
import com.example.profileservice.Model.InterestType;
import com.example.profileservice.Model.Profile;
import com.example.profileservice.Repository.ProfileRepository;
import com.example.profileservice.Service.MediaServiceClient;
import com.example.profileservice.Service.ProfileService;
import com.example.profileservice.util.ProfileValidationUtil;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.time.LocalDate;
import java.time.format.DateTimeParseException;
import java.util.Collections;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Set;

@Service
@RequiredArgsConstructor
public class ProfileServiceImpl implements ProfileService {

    private static final int DEFAULT_LIMIT = 20;
    private static final int MAX_PROFILE_PHOTOS = 5;
    private static final int MAX_LIMIT = 50;

    private final ProfileRepository profileRepository;
    private final ProfileMapper profileMapper;
    private final MediaServiceClient mediaServiceClient;
    private final ProfileValidationUtil validationUtil;
    private final ObjectMapper objectMapper;

    @Override
    @Transactional
    public ProfileResponse createProfile(CreateProfileRequest request, MultipartFile avatar) {
        if (request == null) {
            throw new IllegalArgumentException("Данные профиля обязательны");
        }

        validationUtil.validateUserId(request.getUserId());

        if (profileRepository.existsByUserId(request.getUserId())) {
            throw new ProfileAlreadyExistsException(request.getUserId());
        }

        validateCreateRequest(request);
        validationUtil.validateAvatar(avatar);

        LocalDate birthDate = parseBirthDate(request.getBirthDate());
        validationUtil.validateBirthDate(birthDate);

        Set<InterestType> interests = parseInterestsFromJson(request.getInterests());
        validationUtil.validateInterestsCount(interests.size());

        String mainPhotoUrl = mediaServiceClient.uploadMainPhoto(avatar);

        List<String> photoUrls = new ArrayList<>();
        photoUrls.add(mainPhotoUrl);

        Profile profile = Profile.builder()
                .userId(request.getUserId())
                .firstName(normalizeText(request.getFirstName()))
                .lastName(normalizeText(request.getLastName()))
                .birthDate(birthDate)
                .country(normalizeText(request.getCountry()))
                .gender(normalizeGender(request.getGender()))
                .lookingFor(normalizeGender(request.getLookingFor()))
                .about(normalizeText(request.getAbout()))
                .interests(interests)
                .mainPhotoUrl(mainPhotoUrl)
                .photoUrls(photoUrls)
                .likesCount(0)
                .build();

        Profile savedProfile = profileRepository.save(profile);
        return profileMapper.toProfileResponse(savedProfile, request.getUserId());
    }

    @Override
    @Transactional(readOnly = true)
    public ProfileResponse getProfileByUserId(Long userId, Long currentUserId) {
        validationUtil.validateUserId(userId);

        Profile profile = findProfileByUserId(userId);
        return profileMapper.toProfileResponse(profile, currentUserId);
    }

    @Override
    @Transactional
    public ProfileResponse updateProfile(Long userId, UpdateProfileRequest request) {
        validationUtil.validateUserId(userId);

        if (request == null) {
            throw new IllegalArgumentException("Данные для обновления обязательны");
        }

        Profile profile = findProfileByUserId(userId);

        if (request.getFirstName() != null) {
            validationUtil.validateRequiredText(request.getFirstName(), "Имя обязательно");
            profile.setFirstName(normalizeText(request.getFirstName()));
        }

        if (request.getLastName() != null) {
            validationUtil.validateRequiredText(request.getLastName(), "Фамилия обязательна");
            profile.setLastName(normalizeText(request.getLastName()));
        }

        if (request.getBirthDate() != null) {
            LocalDate birthDate = parseBirthDate(request.getBirthDate());
            validationUtil.validateBirthDate(birthDate);
            profile.setBirthDate(birthDate);
        }

        if (request.getCountry() != null) {
            validationUtil.validateRequiredText(request.getCountry(), "Страна обязательна");
            profile.setCountry(normalizeText(request.getCountry()));
        }

        if (request.getGender() != null) {
            validationUtil.validateGenderValue(request.getGender(), "Пол");
            profile.setGender(normalizeGender(request.getGender()));
        }

        if (request.getLookingFor() != null) {
            validationUtil.validateGenderValue(request.getLookingFor(), "Кого ищет пользователь");
            profile.setLookingFor(normalizeGender(request.getLookingFor()));
        }

        if (request.getAbout() != null) {
            validationUtil.validateAbout(request.getAbout());
            profile.setAbout(normalizeText(request.getAbout()));
        }

        if (request.getInterests() != null) {
            Set<InterestType> interests = parseInterestsFromList(request.getInterests());
            validationUtil.validateInterestsCount(interests.size());
            profile.setInterests(interests);
        }

        Profile savedProfile = profileRepository.save(profile);
        return profileMapper.toProfileResponse(savedProfile, userId);
    }

    @Override
    @Transactional
    public ProfileResponse updateMainPhoto(Long userId, MultipartFile avatar) {
        validationUtil.validateUserId(userId);
        validationUtil.validateAvatar(avatar);

        Profile profile = findProfileByUserId(userId);
        String mainPhotoUrl = mediaServiceClient.uploadMainPhoto(avatar);

        profile.setMainPhotoUrl(mainPhotoUrl);

        Profile savedProfile = profileRepository.save(profile);
        return profileMapper.toProfileResponse(savedProfile, userId);
    }

    @Override
    @Transactional
    public void deleteProfile(Long userId) {
        validationUtil.validateUserId(userId);

        if (!profileRepository.existsByUserId(userId)) {
            throw new ProfileNotFoundException(userId);
        }

        profileRepository.deleteByUserId(userId);
    }

    @Override
    @Transactional(readOnly = true)
    public List<CardProfileResponse> getSwipeProfiles(Long currentUserId, Integer limit) {
        validationUtil.validateUserId(currentUserId);

        Profile currentProfile = findProfileByUserId(currentUserId);
        int safeLimit = normalizeLimit(limit);

        return profileRepository.findAllByUserIdNot(currentUserId)
                .stream()
                .filter(candidate -> isCandidateSuitable(currentProfile, candidate))
                .limit(safeLimit)
                .map(profileMapper::toCardProfileResponse)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<CardProfileResponse> getLikedYouProfilesForDev(Long currentUserId, Integer limit) {
        validationUtil.validateUserId(currentUserId);

        int safeLimit = normalizeLimit(limit);

        return profileRepository.findAllByUserIdNot(currentUserId)
                .stream()
                .limit(safeLimit)
                .map(profileMapper::toCardProfileResponse)
                .toList();
    }

    @Override
    @Transactional
    public ProfileResponse addProfilePhoto(Long userId, MultipartFile photo) {
        validationUtil.validateUserId(userId);
        validationUtil.validateAvatar(photo);

        Profile profile = findProfileByUserId(userId);
        ensurePhotoUrls(profile);

        if (profile.getPhotoUrls().size() >= MAX_PROFILE_PHOTOS) {
            throw new IllegalArgumentException("Можно загрузить не более 5 фотографий");
        }

        String uploadedPhotoUrl = mediaServiceClient.uploadMainPhoto(photo);

        if (!profile.getPhotoUrls().contains(uploadedPhotoUrl)) {
            profile.getPhotoUrls().add(uploadedPhotoUrl);
        }

        if (profile.getMainPhotoUrl() == null || profile.getMainPhotoUrl().isBlank()) {
            profile.setMainPhotoUrl(uploadedPhotoUrl);
        }

        Profile savedProfile = profileRepository.save(profile);
        return profileMapper.toProfileResponse(savedProfile, userId);
    }

    @Override
    @Transactional
    public ProfileResponse setMainPhoto(Long userId, String photoUrl) {
        validationUtil.validateUserId(userId);

        if (photoUrl == null || photoUrl.isBlank()) {
            throw new IllegalArgumentException("photoUrl обязателен");
        }

        Profile profile = findProfileByUserId(userId);
        ensurePhotoUrls(profile);

        String normalizedPhotoUrl = photoUrl.trim();

        if (!profile.getPhotoUrls().contains(normalizedPhotoUrl)) {
            throw new IllegalArgumentException("Нельзя сделать главной фотографию, которой нет в профиле");
        }

        profile.setMainPhotoUrl(normalizedPhotoUrl);

        Profile savedProfile = profileRepository.save(profile);
        return profileMapper.toProfileResponse(savedProfile, userId);
    }

    @Override
    @Transactional
    public ProfileResponse deleteProfilePhoto(Long userId, String photoUrl) {
        validationUtil.validateUserId(userId);

        if (photoUrl == null || photoUrl.isBlank()) {
            throw new IllegalArgumentException("photoUrl обязателен");
        }

        Profile profile = findProfileByUserId(userId);
        ensurePhotoUrls(profile);

        String normalizedPhotoUrl = photoUrl.trim();

        if (profile.getPhotoUrls().size() <= 1) {
            throw new IllegalArgumentException("В профиле должна остаться хотя бы одна фотография");
        }

        boolean removed = profile.getPhotoUrls().remove(normalizedPhotoUrl);

        if (!removed) {
            throw new IllegalArgumentException("Фотография не найдена в профиле");
        }

        if (normalizedPhotoUrl.equals(profile.getMainPhotoUrl())) {
            profile.setMainPhotoUrl(profile.getPhotoUrls().get(0));
        }

        Profile savedProfile = profileRepository.save(profile);
        return profileMapper.toProfileResponse(savedProfile, userId);
    }

    private void validateCreateRequest(CreateProfileRequest request) {
        validationUtil.validateRequiredText(request.getFirstName(), "Имя обязательно");
        validationUtil.validateRequiredText(request.getLastName(), "Фамилия обязательна");
        validationUtil.validateRequiredText(request.getBirthDate(), "Дата рождения обязательна");
        validationUtil.validateRequiredText(request.getCountry(), "Страна обязательна");
        validationUtil.validateGenderValue(request.getGender(), "Пол");
        validationUtil.validateGenderValue(request.getLookingFor(), "Кого ищет пользователь");
        validationUtil.validateAbout(request.getAbout());
    }

    private Profile findProfileByUserId(Long userId) {
        return profileRepository.findByUserId(userId)
                .orElseThrow(() -> new ProfileNotFoundException(userId));
    }

    private LocalDate parseBirthDate(String value) {
        try {
            return LocalDate.parse(value);
        } catch (DateTimeParseException ex) {
            throw new IllegalArgumentException("Дата рождения должна быть в формате yyyy-MM-dd");
        }
    }

    private Set<InterestType> parseInterestsFromJson(String interestsJson) {
        if (interestsJson == null || interestsJson.trim().isEmpty()) {
            return Collections.emptySet();
        }

        try {
            List<String> values = objectMapper.readValue(
                    interestsJson,
                    new TypeReference<List<String>>() {}
            );
            return parseInterestsFromList(values);
        } catch (JsonProcessingException ex) {
            throw new IllegalArgumentException("interests должен быть JSON-массивом строк");
        }
    }

    private Set<InterestType> parseInterestsFromList(List<String> values) {
        if (values == null || values.isEmpty()) {
            return Collections.emptySet();
        }

        Set<InterestType> result = new LinkedHashSet<>();
        for (String value : values) {
            result.add(InterestType.fromClientValue(value));
        }
        return result;
    }

    private boolean isCandidateSuitable(Profile currentProfile, Profile candidate) {
        if (candidate == null) {
            return false;
        }

        String currentLookingFor = normalizeGender(currentProfile.getLookingFor());
        String currentGender = normalizeGender(currentProfile.getGender());
        String candidateGender = normalizeGender(candidate.getGender());
        String candidateLookingFor = normalizeGender(candidate.getLookingFor());

        return currentLookingFor.equals(candidateGender) && candidateLookingFor.equals(currentGender);
    }

    private int normalizeLimit(Integer limit) {
        if (limit == null || limit <= 0) {
            return DEFAULT_LIMIT;
        }
        return Math.min(limit, MAX_LIMIT);
    }

    private String normalizeText(String value) {
        return value == null ? null : value.trim();
    }

    private String normalizeGender(String value) {
        return value == null ? null : value.trim().toLowerCase();
    }

    private void ensurePhotoUrls(Profile profile) {
        if (profile.getPhotoUrls() == null) {
            profile.setPhotoUrls(new ArrayList<>());
        }

        if (profile.getMainPhotoUrl() != null
                && !profile.getMainPhotoUrl().isBlank()
                && !profile.getPhotoUrls().contains(profile.getMainPhotoUrl())) {
            profile.getPhotoUrls().add(0, profile.getMainPhotoUrl());
        }
    }
}
