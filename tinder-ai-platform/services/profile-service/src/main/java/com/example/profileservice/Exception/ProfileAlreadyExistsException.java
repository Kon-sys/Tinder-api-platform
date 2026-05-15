package com.example.profileservice.Exception;

public class ProfileAlreadyExistsException extends RuntimeException {

    public ProfileAlreadyExistsException(Long userId) {
        super("Профиль пользователя с userId=" + userId + " уже существует");
    }

    public ProfileAlreadyExistsException(String message) {
        super(message);
    }
}
