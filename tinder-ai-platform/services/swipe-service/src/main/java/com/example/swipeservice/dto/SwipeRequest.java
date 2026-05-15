package com.example.swipeservice.dto;

import jakarta.validation.constraints.NotNull;

public class SwipeRequest {
    @NotNull
    private Long targetUserId;
    private String swipeType;

    public Long getTargetUserId() { return targetUserId; }
    public void setTargetUserId(Long targetUserId) { this.targetUserId = targetUserId; }
    public String getSwipeType() { return swipeType; }
    public void setSwipeType(String swipeType) { this.swipeType = swipeType; }
}
