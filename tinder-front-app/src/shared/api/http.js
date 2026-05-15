import { authStorage } from "../lib/authStorage";

export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8080";

export async function parseResponse(response) {
    const text = await response.text();
    if (!text) return {};

    try {
        return JSON.parse(text);
    } catch {
        return { message: text };
    }
}

export async function apiRequest(path, options = {}) {
    const {
        method = "GET",
        body,
        auth = true,
        headers = {},
        formData = false,
    } = options;

    const requestHeaders = { ...headers };

    if (auth) {
        const token = authStorage.getAccessToken();
        if (token) requestHeaders.Authorization = `Bearer ${token}`;
    }

    if (body && !formData && !(body instanceof FormData)) {
        requestHeaders["Content-Type"] = "application/json";
    }

    const response = await fetch(`${API_BASE_URL}${path}`, {
        method,
        headers: requestHeaders,
        body: body instanceof FormData ? body : body ? JSON.stringify(body) : undefined,
    });

    const data = await parseResponse(response);

    if (!response.ok) {
        throw new Error(data.message || data.error || `Ошибка запроса: ${response.status}`);
    }

    return data;
}
