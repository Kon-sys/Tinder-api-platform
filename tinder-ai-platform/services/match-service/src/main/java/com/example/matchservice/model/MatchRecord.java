package com.example.matchservice.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "matches", uniqueConstraints = @UniqueConstraint(name = "uk_match_pair", columnNames = {"user_low_id", "user_high_id"}))
public class MatchRecord {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "user_low_id", nullable = false)
    private Long userLowId;

    @Column(name = "user_high_id", nullable = false)
    private Long userHighId;

    @Column(name = "chat_id")
    private Long chatId;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private MatchStatus status = MatchStatus.ACTIVE;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    public MatchRecord() {}

    public MatchRecord(Long firstUserId, Long secondUserId) {
        this.userLowId = Math.min(firstUserId, secondUserId);
        this.userHighId = Math.max(firstUserId, secondUserId);
    }

    @PrePersist
    public void onCreate() {
        if (createdAt == null) createdAt = LocalDateTime.now();
        if (status == null) status = MatchStatus.ACTIVE;
    }

    public Long getId() { return id; }
    public Long getUserLowId() { return userLowId; }
    public void setUserLowId(Long userLowId) { this.userLowId = userLowId; }
    public Long getUserHighId() { return userHighId; }
    public void setUserHighId(Long userHighId) { this.userHighId = userHighId; }
    public Long getChatId() { return chatId; }
    public void setChatId(Long chatId) { this.chatId = chatId; }
    public MatchStatus getStatus() { return status; }
    public void setStatus(MatchStatus status) { this.status = status; }
    public LocalDateTime getCreatedAt() { return createdAt; }
}
