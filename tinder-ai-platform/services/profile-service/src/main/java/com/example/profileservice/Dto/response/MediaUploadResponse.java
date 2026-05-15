package com.example.profileservice.Dto.response;

import com.fasterxml.jackson.annotation.JsonIgnore;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class MediaUploadResponse {

    private String url;
    private String fileUrl;
    private String imageUrl;

    @JsonIgnore
    public String getResolvedUrl() {
        if (hasText(url)) {
            return url.trim();
        }
        if (hasText(fileUrl)) {
            return fileUrl.trim();
        }
        if (hasText(imageUrl)) {
            return imageUrl.trim();
        }
        return null;
    }

    private boolean hasText(String value) {
        return value != null && !value.trim().isEmpty();
    }
}
