import { apiRequest } from "./http";

export function getRecommendations(limit = 30) {
    return apiRequest(`/api/recommendations?limit=${limit}`);
}
