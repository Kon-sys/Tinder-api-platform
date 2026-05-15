import { apiRequest } from "./http";

export function getChats() {
    return apiRequest("/api/chats");
}

export function getChatMessages(chatId) {
    return apiRequest(`/api/chats/${chatId}/messages`);
}

export function sendChatMessage(chatId, text) {
    return apiRequest(`/api/chats/${chatId}/messages`, {
        method: "POST",
        body: { text },
    });
}
