package com.example.mediaservice.Repository;

import com.example.mediaservice.Model.MediaFile;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface MediaFileRepository extends JpaRepository<MediaFile, Long> {
    Optional<MediaFile> findByStoredFilename(String storedFilename);
}
