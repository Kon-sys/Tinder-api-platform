package com.example.mediaservice.Dto;

import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class MediaUploadResponse {
    private Long id;
    private String url;
    private String fileUrl;
    private String imageUrl;
    private String originalFilename;
    private String contentType;
    private Long sizeBytes;
}
