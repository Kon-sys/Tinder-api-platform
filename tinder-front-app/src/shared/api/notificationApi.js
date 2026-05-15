import { apiRequest } from "./http";

export function getNotifications() {
    return apiRequest("/api/notifications");
}

export function markNotificationRead(id) {
    return apiRequest(`/api/notifications/${id}/read`, { method: "PATCH" });
}
