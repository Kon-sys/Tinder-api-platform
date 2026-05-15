package com.example.profileservice.Dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.List;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ProfileResponse {

    private Long userId;
    private String firstName;
    private String lastName;
    private String birthDate;
    private Integer age;
    private String country;
    private String gender;
    private String lookingFor;
    private String about;
    private List<String> interests;
    private String mainPhotoUrl;

    /** Alias for frontend cards. */
    private String photo;

    /** Compatibility with ProfilePage if it expects photos array. */
    private List<String> photos;

    private Integer likesCount;
    private String status;
    private Boolean ownProfile;
}
