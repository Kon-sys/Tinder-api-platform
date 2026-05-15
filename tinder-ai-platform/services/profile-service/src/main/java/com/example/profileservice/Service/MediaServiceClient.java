package com.example.profileservice.Service;

import org.springframework.web.multipart.MultipartFile;

public interface MediaServiceClient {

    String uploadMainPhoto(MultipartFile file);
}
