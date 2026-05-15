package com.example.profileservice.Mapper;

import com.example.profileservice.Dto.response.CardProfileResponse;
import com.example.profileservice.Dto.response.ProfileResponse;
import com.example.profileservice.Model.InterestType;
import com.example.profileservice.Model.Profile;
import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.LinkedHashSet;
import java.time.LocalDate;
import java.time.Period;
import java.util.Collections;
import java.util.List;

@Component
public class ProfileMapper {

    public ProfileResponse toProfileResponse(Profile profile, Long currentUserId) {
        String mainPhotoUrl = profile.getMainPhotoUrl();
        List<String> photos = mapPhotos(profile);

        return ProfileResponse.builder()
                .userId(profile.getUserId())
                .firstName(profile.getFirstName())
                .lastName(profile.getLastName())
                .birthDate(profile.getBirthDate() == null ? null : profile.getBirthDate().toString())
                .age(calculateAge(profile.getBirthDate()))
                .country(profile.getCountry())
                .gender(profile.getGender())
                .lookingFor(profile.getLookingFor())
                .about(profile.getAbout())
                .interests(mapInterests(profile))
                .mainPhotoUrl(mainPhotoUrl)
                .photo(mainPhotoUrl)
                .photos(photos)
                .likesCount(profile.getLikesCount() == null ? 0 : profile.getLikesCount())
                .status(profile.getStatus())
                .ownProfile(currentUserId != null && currentUserId.equals(profile.getUserId()))
                .build();
    }

    public CardProfileResponse toCardProfileResponse(Profile profile) {
        return CardProfileResponse.builder()
                .id(profile.getUserId())
                .userId(profile.getUserId())
                .name(profile.getFirstName())
                .age(calculateAge(profile.getBirthDate()))
                .country(profile.getCountry())
                .photo(profile.getMainPhotoUrl())
                .about(profile.getAbout())
                .interests(mapInterests(profile))
                .gender(profile.getGender())
                .lookingFor(profile.getLookingFor())
                .likesCount(profile.getLikesCount() == null ? 0 : profile.getLikesCount())
                .status(profile.getStatus())
                .build();
    }

    private List<String> mapInterests(Profile profile) {
        if (profile.getInterests() == null || profile.getInterests().isEmpty()) {
            return Collections.emptyList();
        }

        return profile.getInterests()
                .stream()
                .map(InterestType::getCode)
                .toList();
    }

    private Integer calculateAge(LocalDate birthDate) {
        if (birthDate == null) {
            return null;
        }
        return Period.between(birthDate, LocalDate.now()).getYears();
    }

    private boolean hasText(String value) {
        return value != null && !value.trim().isEmpty();
    }

    private List<String> mapPhotos(Profile profile) {
        LinkedHashSet<String> result = new LinkedHashSet<>();

        if (hasText(profile.getMainPhotoUrl())) {
            result.add(profile.getMainPhotoUrl().trim());
        }

        if (profile.getPhotoUrls() != null) {
            profile.getPhotoUrls()
                    .stream()
                    .filter(this::hasText)
                    .map(String::trim)
                    .forEach(result::add);
        }

        return new ArrayList<>(result);
    }
}
