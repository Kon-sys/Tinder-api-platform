package com.example.mediaservice.Exception;

public class InvalidMediaFileException extends RuntimeException {
    public InvalidMediaFileException(String message) {
        super(message);
    }
}
