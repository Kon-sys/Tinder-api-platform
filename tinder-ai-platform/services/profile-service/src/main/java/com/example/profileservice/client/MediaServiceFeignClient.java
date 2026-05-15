package com.example.profileservice.client;

import com.example.profileservice.Dto.response.MediaUploadResponse;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.multipart.MultipartFile;

@FeignClient(
        name = "media-service",
        url = "${services.media.url}"
)
public interface MediaServiceFeignClient {

    @PostMapping(
            value = "${services.media.upload-path:/api/media/upload}",
            consumes = MediaType.MULTIPART_FORM_DATA_VALUE
    )
    MediaUploadResponse uploadFile(@RequestPart("file") MultipartFile file);
}
