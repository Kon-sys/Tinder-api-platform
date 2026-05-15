package com.example.profileservice.Model;

import jakarta.persistence.CollectionTable;
import jakarta.persistence.Column;
import jakarta.persistence.ElementCollection;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import jakarta.persistence.OrderColumn;

import java.util.ArrayList;
import java.util.List;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.LinkedHashSet;
import java.util.Set;

@Entity
@Table(
        name = "profiles",
        uniqueConstraints = {
                @UniqueConstraint(name = "uk_profile_user_id", columnNames = "user_id")
        }
)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Profile {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "user_id", nullable = false, unique = true)
    private Long userId;

    @Column(name = "first_name", nullable = false, length = 80)
    private String firstName;

    @Column(name = "last_name", nullable = false, length = 80)
    private String lastName;

    @Column(name = "birth_date", nullable = false)
    private LocalDate birthDate;

    @Column(nullable = false, length = 80)
    private String country;

    @Column(nullable = false, length = 20)
    private String gender;

    @Column(name = "looking_for", nullable = false, length = 20)
    private String lookingFor;

    @Column(columnDefinition = "TEXT", nullable = false)
    private String about;

    @Column(name = "main_photo_url", columnDefinition = "TEXT")
    private String mainPhotoUrl;

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(
            name = "profile_photos",
            joinColumns = @JoinColumn(name = "profile_id")
    )
    @OrderColumn(name = "sort_order")
    @Column(name = "photo_url", nullable = false, columnDefinition = "TEXT")
    @Builder.Default
    private List<String> photoUrls = new ArrayList<>();

    @Column(name = "likes_count", nullable = false)
    @Builder.Default
    private Integer likesCount = 0;

    @Column(nullable = false, length = 30)
    @Builder.Default
    private String status = "ACTIVE";

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(
            name = "profile_interests",
            joinColumns = @JoinColumn(name = "profile_id")
    )
    @Enumerated(EnumType.STRING)
    @Column(name = "interest", nullable = false, length = 40)
    @Builder.Default
    private Set<InterestType> interests = new LinkedHashSet<>();

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt;

    @PrePersist
    protected void onCreate() {
        LocalDateTime now = LocalDateTime.now();
        createdAt = now;
        updatedAt = now;

        if (likesCount == null) {
            likesCount = 0;
        }

        if (status == null) {
            status = "ACTIVE";
        }

        if (interests == null) {
            interests = new LinkedHashSet<>();
        }

        if (photoUrls == null) {
            photoUrls = new ArrayList<>();
        }

        if (mainPhotoUrl != null && !mainPhotoUrl.isBlank() && !photoUrls.contains(mainPhotoUrl)) {
            photoUrls.add(0, mainPhotoUrl);
        }
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();

        if (likesCount == null) {
            likesCount = 0;
        }

        if (status == null) {
            status = "ACTIVE";
        }

        if (interests == null) {
            interests = new LinkedHashSet<>();
        }

        if (photoUrls == null) {
            photoUrls = new ArrayList<>();
        }

        if (mainPhotoUrl != null && !mainPhotoUrl.isBlank() && !photoUrls.contains(mainPhotoUrl)) {
            photoUrls.add(0, mainPhotoUrl);
        }
    }
}
