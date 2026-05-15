package com.example.mediaservice.Service;

import com.example.mediaservice.Dto.MediaUploadResponse;
import org.springframework.web.multipart.MultipartFile;

public interface MediaStorageService {
    MediaUploadResponse upload(MultipartFile file);
}
