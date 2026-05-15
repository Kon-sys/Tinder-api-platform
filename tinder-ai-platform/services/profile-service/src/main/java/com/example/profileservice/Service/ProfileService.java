package com.example.profileservice.Service;

import com.example.profileservice.Dto.request.CreateProfileRequest;
import com.example.profileservice.Dto.request.UpdateProfileRequest;
import com.example.profileservice.Dto.response.CardProfileResponse;
import com.example.profileservice.Dto.response.ProfileResponse;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

public interface ProfileService {

    ProfileResponse createProfile(CreateProfileRequest request, MultipartFile avatar);

    ProfileResponse getProfileByUserId(Long userId, Long currentUserId);

    ProfileResponse updateProfile(Long userId, UpdateProfileRequest request);

    ProfileResponse updateMainPhoto(Long userId, MultipartFile avatar);

    void deleteProfile(Long userId);

    List<CardProfileResponse> getSwipeProfiles(Long currentUserId, Integer limit);

    List<CardProfileResponse> getLikedYouProfilesForDev(Long currentUserId, Integer limit);

    ProfileResponse addProfilePhoto(Long userId, MultipartFile photo);

    ProfileResponse setMainPhoto(Long userId, String photoUrl);

    ProfileResponse deleteProfilePhoto(Long userId, String photoUrl);
}
