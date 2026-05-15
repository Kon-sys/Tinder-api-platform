package com.example.profileservice.util;

import org.springframework.stereotype.Component;
import org.springframework.web.multipart.MultipartFile;

import java.time.LocalDate;
import java.time.Period;
import java.util.Set;

@Component
public class ProfileValidationUtil {

    private static final int MIN_AGE = 18;
    private static final int MIN_ABOUT_LENGTH = 10;
    private static final int MAX_ABOUT_LENGTH = 220;
    private static final int MAX_INTERESTS_COUNT = 5;

    public void validateRequiredText(String value, String fieldMessage) {
        if (value == null || value.trim().isEmpty()) {
            throw new IllegalArgumentException(fieldMessage);
        }
    }

    public void validateUserId(Long userId) {
        if (userId == null) {
            throw new IllegalArgumentException("userId обязателен");
        }

        if (userId <= 0) {
            throw new IllegalArgumentException("userId должен быть положительным числом");
        }
    }

    public void validateGenderValue(String value, String fieldName) {
        validateRequiredText(value, fieldName + " обязателен");

        String normalized = value.trim().toLowerCase();
        if (!Set.of("male", "female").contains(normalized)) {
            throw new IllegalArgumentException(fieldName + " должен быть male или female");
        }
    }

    public void validateBirthDate(LocalDate birthDate) {
        if (birthDate == null) {
            throw new IllegalArgumentException("Дата рождения обязательна");
        }

        if (birthDate.isAfter(LocalDate.now())) {
            throw new IllegalArgumentException("Дата рождения не может быть в будущем");
        }

        int age = Period.between(birthDate, LocalDate.now()).getYears();
        if (age < MIN_AGE) {
            throw new IllegalArgumentException("Создать профиль можно только с 18 лет");
        }
    }

    public void validateAbout(String about) {
        validateRequiredText(about, "Описание профиля обязательно");

        int length = about.trim().length();
        if (length < MIN_ABOUT_LENGTH) {
            throw new IllegalArgumentException("Описание должно быть минимум 10 символов");
        }

        if (length > MAX_ABOUT_LENGTH) {
            throw new IllegalArgumentException("Описание не должно превышать 220 символов");
        }
    }

    public void validateInterestsCount(int count) {
        if (count == 0) {
            throw new IllegalArgumentException("Нужно выбрать хотя бы один интерес");
        }

        if (count > MAX_INTERESTS_COUNT) {
            throw new IllegalArgumentException("Можно выбрать не более 5 интересов");
        }
    }

    public void validateAvatar(MultipartFile avatar) {
        if (avatar == null || avatar.isEmpty()) {
            throw new IllegalArgumentException("Фото профиля обязательно");
        }

        String contentType = avatar.getContentType();
        if (contentType == null || !contentType.toLowerCase().startsWith("image/")) {
            throw new IllegalArgumentException("Файл должен быть изображением");
        }
    }
}
