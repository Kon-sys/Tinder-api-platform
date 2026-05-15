import { apiRequest } from "./http";

export function getAdminStatistics() {
    return apiRequest("/api/admin/statistics");
}

export function getAdminActivity() {
    return apiRequest("/api/admin/analytics/activity");
}

export function getAdminUsers() {
    return apiRequest("/api/admin/users");
}

export function updateAdminUserStatus(userId, status) {
    return apiRequest(`/api/admin/users/${userId}/status`, {
        method: "PATCH",
        body: { status },
    });
}

export function updateAdminUserRole(userId, role) {
    return apiRequest(`/api/admin/users/${userId}/role`, {
        method: "PATCH",
        body: { role },
    });
}