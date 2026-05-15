package com.example.profileservice.Service.impl;

import com.example.profileservice.Dto.response.MediaUploadResponse;
import com.example.profileservice.Exception.MediaUploadException;
import com.example.profileservice.Service.MediaServiceClient;
import com.example.profileservice.client.MediaServiceFeignClient;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

@Service
@RequiredArgsConstructor
public class MediaServiceClientImpl implements MediaServiceClient {

    private final MediaServiceFeignClient mediaServiceFeignClient;

    @Override
    public String uploadMainPhoto(MultipartFile file) {
        try {
            MediaUploadResponse response = mediaServiceFeignClient.uploadFile(file);

            if (response == null || response.getResolvedUrl() == null || response.getResolvedUrl().isBlank()) {
                throw new MediaUploadException("Media-service не вернул ссылку на файл");
            }

            return response.getResolvedUrl();
        } catch (MediaUploadException ex) {
            throw ex;
        } catch (Exception ex) {
            throw new MediaUploadException("Не удалось загрузить фото в media-service", ex);
        }
    }
}
