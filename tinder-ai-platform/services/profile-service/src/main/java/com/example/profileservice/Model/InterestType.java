package com.example.profileservice.Model;

import java.util.Arrays;

public enum InterestType {
    SPORT("sport", "Спорт"),
    BOOKS("books", "Книги"),
    OUTDOOR("outdoor", "Активный отдых"),
    PROGRAMMING("programming", "Программирование"),
    MUSIC("music", "Музыка"),
    TRAVEL("travel", "Путешествия"),
    CINEMA("cinema", "Кино"),
    GAMES("games", "Игры"),
    PHOTO("photo", "Фотография"),
    COOKING("cooking", "Кулинария"),
    ART("art", "Искусство"),
    DANCE("dance", "Танцы");

    private final String code;
    private final String label;

    InterestType(String code, String label) {
        this.code = code;
        this.label = label;
    }

    public String getCode() {
        return code;
    }

    public String getLabel() {
        return label;
    }

    public static InterestType fromClientValue(String value) {
        if (value == null || value.trim().isEmpty()) {
            throw new IllegalArgumentException("Интерес не может быть пустым");
        }

        String normalized = value.trim();

        return Arrays.stream(values())
                .filter(interest -> interest.code.equalsIgnoreCase(normalized)
                        || interest.label.equalsIgnoreCase(normalized)
                        || interest.name().equalsIgnoreCase(normalized))
                .findFirst()
                .orElseThrow(() -> new IllegalArgumentException("Неизвестный интерес: " + value));
    }
}
