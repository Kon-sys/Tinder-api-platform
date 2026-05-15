package com.example.mediaservice.Service.impl;

import com.example.mediaservice.Config.MediaStorageProperties;
import com.example.mediaservice.Dto.MediaUploadResponse;
import com.example.mediaservice.Exception.InvalidMediaFileException;
import com.example.mediaservice.Exception.MediaStorageException;
import com.example.mediaservice.Model.MediaFile;
import com.example.mediaservice.Repository.MediaFileRepository;
import com.example.mediaservice.Service.MediaStorageService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.Locale;
import java.util.Set;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class MediaStorageServiceImpl implements MediaStorageService {

    private static final long MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024;
    private static final Set<String> ALLOWED_EXTENSIONS = Set.of("jpg", "jpeg", "png", "webp");

    private final MediaStorageProperties properties;
    private final MediaFileRepository mediaFileRepository;

    @Override
    public MediaUploadResponse upload(MultipartFile file) {
        validateFile(file);

        String originalFilename = cleanOriginalFilename(file.getOriginalFilename());
        String extension = extractExtension(originalFilename);
        String storedFilename = UUID.randomUUID() + "." + extension;

        String url = uploadToLocalStorage(file, storedFilename);

        MediaFile mediaFile = MediaFile.builder()
                .originalFilename(originalFilename)
                .storedFilename(storedFilename)
                .contentType(file.getContentType())
                .sizeBytes(file.getSize())
                .url(url)
                .provider("local")
                .build();

        MediaFile saved = mediaFileRepository.save(mediaFile);

        return MediaUploadResponse.builder()
                .id(saved.getId())
                .url(saved.getUrl())
                .fileUrl(saved.getUrl())
                .imageUrl(saved.getUrl())
                .originalFilename(saved.getOriginalFilename())
                .contentType(saved.getContentType())
                .sizeBytes(saved.getSizeBytes())
                .build();
    }

    private void validateFile(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new InvalidMediaFileException("Файл не передан или пустой");
        }

        if (file.getSize() > MAX_FILE_SIZE_BYTES) {
            throw new InvalidMediaFileException("Файл слишком большой. Максимальный размер: 10 MB");
        }

        String contentType = file.getContentType();
        if (contentType == null || !contentType.toLowerCase(Locale.ROOT).startsWith("image/")) {
            throw new InvalidMediaFileException("Можно загружать только изображения");
        }

        String originalFilename = cleanOriginalFilename(file.getOriginalFilename());
        String extension = extractExtension(originalFilename);

        if (!ALLOWED_EXTENSIONS.contains(extension)) {
            throw new InvalidMediaFileException("Разрешены только изображения: jpg, jpeg, png, webp");
        }
    }

    private String uploadToLocalStorage(MultipartFile file, String storedFilename) {
        try {
            Path uploadDir = Paths.get(properties.getLocalUploadDir()).toAbsolutePath().normalize();
            Files.createDirectories(uploadDir);

            Path targetPath = uploadDir.resolve(storedFilename).normalize();
            file.transferTo(targetPath.toFile());

            return normalizeBaseUrl(properties.getPublicBaseUrl()) + "/uploads/" + storedFilename;
        } catch (IOException ex) {
            throw new MediaStorageException("Не удалось сохранить файл локально", ex);
        }
    }

    private String cleanOriginalFilename(String originalFilename) {
        String cleaned = StringUtils.cleanPath(originalFilename == null ? "image.jpg" : originalFilename);

        if (cleaned.contains("..")) {
            throw new InvalidMediaFileException("Некорректное имя файла");
        }

        return cleaned;
    }

    private String extractExtension(String filename) {
        int dotIndex = filename.lastIndexOf('.');

        if (dotIndex < 0 || dotIndex == filename.length() - 1) {
            throw new InvalidMediaFileException("У файла должно быть расширение jpg, jpeg, png или webp");
        }

        return filename.substring(dotIndex + 1).toLowerCase(Locale.ROOT);
    }

    private String normalizeBaseUrl(String baseUrl) {
        if (baseUrl == null || baseUrl.isBlank()) {
            return "";
        }

        return baseUrl.endsWith("/") ? baseUrl.substring(0, baseUrl.length() - 1) : baseUrl;
    }
}