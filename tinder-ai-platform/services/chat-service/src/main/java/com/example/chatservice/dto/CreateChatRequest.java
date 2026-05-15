package com.example.chatservice.dto;

import jakarta.validation.constraints.NotNull;

public class CreateChatRequest {
    @NotNull private Long matchId;
    @NotNull private Long firstUserId;
    @NotNull private Long secondUserId;
    public Long getMatchId() { return matchId; }
    public void setMatchId(Long matchId) { this.matchId = matchId; }
    public Long getFirstUserId() { return firstUserId; }
    public void setFirstUserId(Long firstUserId) { this.firstUserId = firstUserId; }
    public Long getSecondUserId() { return secondUserId; }
    public void setSecondUserId(Long secondUserId) { this.secondUserId = secondUserId; }
}
