package com.example.profileservice.Exception;

public class ProfileNotFoundException extends RuntimeException {

    public ProfileNotFoundException(Long userId) {
        super("Профиль пользователя с userId=" + userId + " не найден");
    }

    public ProfileNotFoundException(String message) {
        super(message);
    }
}
