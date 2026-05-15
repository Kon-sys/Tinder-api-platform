package com.example.profileservice.Dto.request;

import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.List;

@Getter
@Setter
@NoArgsConstructor
public class UpdateProfileRequest {

    private String firstName;
    private String lastName;
    private String birthDate;
    private String country;
    private String gender;
    private String lookingFor;
    private String about;
    private List<String> interests;
}
