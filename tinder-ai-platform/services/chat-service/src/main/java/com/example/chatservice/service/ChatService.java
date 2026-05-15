package com.example.chatservice.service;

import com.example.chatservice.dto.CreateChatRequest;
import com.example.chatservice.dto.SendMessageRequest;
import com.example.chatservice.model.Chat;
import com.example.chatservice.model.ChatMessage;
import com.example.chatservice.repository.ChatMessageRepository;
import com.example.chatservice.repository.ChatRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.client.RestTemplate;

import java.time.format.DateTimeFormatter;
import java.util.*;

@Service
public class ChatService {
    private final ChatRepository chatRepository;
    private final ChatMessageRepository messageRepository;
    private final RestTemplate restTemplate;
    private final String profileServiceUrl;
    private final String notificationServiceUrl;

    public ChatService(ChatRepository chatRepository, ChatMessageRepository messageRepository, RestTemplate restTemplate,
                       @Value("${services.profile.url}") String profileServiceUrl,
                       @Value("${services.notification.url}") String notificationServiceUrl) {
        this.chatRepository = chatRepository;
        this.messageRepository = messageRepository;
        this.restTemplate = restTemplate;
        this.profileServiceUrl = profileServiceUrl;
        this.notificationServiceUrl = notificationServiceUrl;
    }

    @Transactional
    public Map<String, Object> createOrGet(CreateChatRequest request) {
        Chat chat = chatRepository.findByMatchId(request.getMatchId())
                .orElseGet(() -> chatRepository.save(new Chat(request.getMatchId(), request.getFirstUserId(), request.getSecondUserId())));
        return toChatResponse(chat, null);
    }

    public List<Map<String, Object>> getChats(Long userId) {
        if (userId == null) return List.of();
        return chatRepository.findAllByUserLowIdOrUserHighIdOrderByUpdatedAtDesc(userId, userId).stream()
                .map(chat -> toChatResponse(chat, userId))
                .toList();
    }

    public List<Map<String, Object>> getMessages(Long userId, Long chatId) {
        Chat chat = getAccessibleChat(userId, chatId);
        return messageRepository.findAllByChatIdOrderByCreatedAtAsc(chat.getId()).stream()
                .map(message -> toMessageResponse(message, userId))
                .toList();
    }

    @Transactional
    public Map<String, Object> sendMessage(Long userId, Long chatId, SendMessageRequest request) {
        Chat chat = getAccessibleChat(userId, chatId);
        String text = request.getText() == null ? "" : request.getText().trim();
        if (text.isEmpty()) throw new IllegalArgumentException("Сообщение не может быть пустым");
        ChatMessage saved = messageRepository.save(new ChatMessage(chat.getId(), userId, text));
        chat.setLastMessage(text);
        chatRepository.save(chat);
        createNotification(opponentId(chat, userId), "MESSAGE", "Новое сообщение", text);
        return toMessageResponse(saved, userId);
    }

    public Map<String, Object> statistics() {
        return Map.of("chats", chatRepository.count(), "messages", messageRepository.count());
    }

    private Chat getAccessibleChat(Long userId, Long chatId) {
        if (userId == null) throw new IllegalArgumentException("X-User-Id обязателен");
        Chat chat = chatRepository.findById(chatId).orElseThrow(() -> new IllegalArgumentException("Чат не найден"));
        if (!userId.equals(chat.getUserLowId()) && !userId.equals(chat.getUserHighId())) throw new IllegalArgumentException("Нет доступа к чату");
        return chat;
    }

    private Map<String, Object> toChatResponse(Chat chat, Long currentUserId) {
        Long opponentId = currentUserId == null ? null : opponentId(chat, currentUserId);
        Map<String, Object> response = new LinkedHashMap<>();
        response.put("id", chat.getId());
        response.put("chatId", chat.getId());
        response.put("matchId", chat.getMatchId());
        response.put("userLowId", chat.getUserLowId());
        response.put("userHighId", chat.getUserHighId());
        response.put("opponentUserId", opponentId);
        response.put("opponent", opponentId == null ? null : loadProfile(opponentId));
        response.put("lastMessage", chat.getLastMessage() == null ? "Чат создан. Напишите первое сообщение." : chat.getLastMessage());
        response.put("messagesCount", messageRepository.countByChatId(chat.getId()));
        response.put("updatedAt", chat.getUpdatedAt());
        return response;
    }

    private Map<String, Object> toMessageResponse(ChatMessage message, Long currentUserId) {
        Map<String, Object> response = new LinkedHashMap<>();
        response.put("id", message.getId());
        response.put("chatId", message.getChatId());
        response.put("senderUserId", message.getSenderUserId());
        response.put("sender", message.getSenderUserId().equals(currentUserId) ? "me" : "other");
        response.put("text", message.getText());
        response.put("createdAt", message.getCreatedAt());
        response.put("time", message.getCreatedAt() == null ? "" : message.getCreatedAt().format(DateTimeFormatter.ofPattern("HH:mm")));
        return response;
    }

    private Long opponentId(Chat chat, Long currentUserId) {
        return currentUserId.equals(chat.getUserLowId()) ? chat.getUserHighId() : chat.getUserLowId();
    }

    private Map<String, Object> loadProfile(Long userId) {
        try {
            ResponseEntity<Map<String, Object>> response = restTemplate.exchange(profileServiceUrl + "/api/profile/internal/cards/" + userId, HttpMethod.GET, HttpEntity.EMPTY, new ParameterizedTypeReference<>() {});
            return response.getBody() == null ? Map.of("userId", userId) : response.getBody();
        } catch (Exception ex) {
            return Map.of("userId", userId, "name", "Пользователь " + userId);
        }
    }

    private void createNotification(Long userId, String type, String title, String message) {
        try {
            Map<String, Object> body = new LinkedHashMap<>();
            body.put("userId", userId);
            body.put("type", type);
            body.put("title", title);
            body.put("message", message);
            restTemplate.postForEntity(notificationServiceUrl + "/api/internal/notifications", body, Map.class);
        } catch (Exception ignored) {
        }
    }
}
