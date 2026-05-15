package com.example.profileservice.Dto.request;

import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
public class CreateProfileRequest {

    private Long userId;
    private String firstName;
    private String lastName;
    private String birthDate;
    private String country;
    private String gender;
    private String lookingFor;
    private String about;

    /**
     * Comes from frontend FormData as JSON string:
     * ["Спорт", "Музыка"] or ["sport", "music"]
     */
    private String interests;
}
