import { apiRequest } from "./http";

function withQuery(path, params = {}) {
    const search = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== "") {
            search.set(key, String(value));
        }
    });

    const query = search.toString();
    return query ? `${path}?${query}` : path;
}

export function createProfile(formData) {
    return apiRequest("/api/profile", {
        method: "POST",
        body: formData,
        formData: true,
    });
}

export function getProfile(userId, currentUserId) {
    return apiRequest(withQuery(`/api/profile/${userId}`, { currentUserId }));
}

export function getMyProfile(userId) {
    return apiRequest(withQuery("/api/profile/me", { userId }));
}

export function updateProfile(userId, payload) {
    return apiRequest(`/api/profile/${userId}`, {
        method: "PATCH",
        body: payload,
    });
}

export function addProfilePhoto(userId, formData) {
    return apiRequest(`/api/profile/${userId}/photos`, {
        method: "POST",
        body: formData,
        formData: true,
    });
}

export function setMainProfilePhoto(userId, photoUrl) {
    return apiRequest(`/api/profile/${userId}/photos/main`, {
        method: "PATCH",
        body: { photoUrl },
    });
}

export function deleteProfilePhoto(userId, photoUrl) {
    return apiRequest(`/api/profile/${userId}/photos`, {
        method: "DELETE",
        body: { photoUrl },
    });
}

export function updateMainPhoto(userId, formData) {
    return apiRequest(`/api/profile/${userId}/main-photo`, {
        method: "PATCH",
        body: formData,
        formData: true,
    });
}

export function deleteProfile(userId) {
    return apiRequest(`/api/profile/${userId}`, {
        method: "DELETE",
    });
}

export function getSwipeProfiles(currentUserId, limit = 20) {
    return apiRequest(withQuery("/api/profile/swipe", { currentUserId, limit }));
}

export function getLikedYouProfiles(currentUserId, limit = 20) {
    return apiRequest(withQuery("/api/profile/liked-you", { currentUserId, limit }));
}
