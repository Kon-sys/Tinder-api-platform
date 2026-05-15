import { API_BASE_URL } from "../api/http";

export function resolveMediaUrl(url) {
    if (!url) return "/assets/images/avatar-notifications.png";
    if (url.startsWith("http://") || url.startsWith("https://") || url.startsWith("data:")) return url;
    if (url.startsWith("/uploads/")) return `${API_BASE_URL}${url}`;
    return url;
}
