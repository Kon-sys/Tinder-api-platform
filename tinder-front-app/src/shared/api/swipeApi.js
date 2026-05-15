import { apiRequest } from "./http";

export function sendSwipe(targetUserId, swipeType = "LIKE") {
    return apiRequest("/api/swipes", {
        method: "POST",
        body: { targetUserId, swipeType },
    });
}

export function getLikedYou(limit = 30) {
    return apiRequest(`/api/swipes/liked-you?limit=${limit}`);
}
