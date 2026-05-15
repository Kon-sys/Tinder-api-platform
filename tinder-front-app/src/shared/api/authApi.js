import { apiRequest } from "./http";

export function login(payload) {
    return apiRequest("/api/auth/login", {
        method: "POST",
        auth: false,
        body: payload,
    });
}

export function register(payload) {
    return apiRequest("/api/auth/register", {
        method: "POST",
        auth: false,
        body: payload,
    });
}

export function refreshToken(refreshToken) {
    return apiRequest("/api/auth/refresh", {
        method: "POST",
        auth: false,
        body: { refreshToken },
    });
}
