package com.example.mediaservice.Controller;

import com.example.mediaservice.Dto.MediaUploadResponse;
import com.example.mediaservice.Service.MediaStorageService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/media")
@RequiredArgsConstructor
public class MediaController {

    private final MediaStorageService mediaStorageService;

    @PostMapping(value = "/upload", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<MediaUploadResponse> upload(
            @RequestPart(value = "file", required = false) MultipartFile file,
            @RequestPart(value = "avatar", required = false) MultipartFile avatar
    ) {
        MultipartFile targetFile = file != null ? file : avatar;
        return ResponseEntity.ok(mediaStorageService.upload(targetFile));
    }

    @PostMapping(value = "/profile/photos", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<MediaUploadResponse> uploadProfilePhoto(
            @RequestPart(value = "file", required = false) MultipartFile file,
            @RequestPart(value = "avatar", required = false) MultipartFile avatar
    ) {
        MultipartFile targetFile = file != null ? file : avatar;
        return ResponseEntity.ok(mediaStorageService.upload(targetFile));
    }

    @PatchMapping("/profile/photos/{id}/main")
    public ResponseEntity<MediaUploadResponse> markMain(@PathVariable Long id) {
        return ResponseEntity.ok(MediaUploadResponse.builder().id(id).build());
    }

}
