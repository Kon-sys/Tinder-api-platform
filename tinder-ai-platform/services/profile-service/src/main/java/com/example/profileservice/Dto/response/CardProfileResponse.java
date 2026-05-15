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
public class CardProfileResponse {

    private Long id;
    private Long userId;
    private String name;
    private Integer age;
    private String country;
    private String photo;
    private String about;
    private List<String> interests;
    private String status;
    private Integer likesCount;
    private String lookingFor;
    private String gender;
}
