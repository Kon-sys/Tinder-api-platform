package com.example.chatservice.controller;

import com.example.chatservice.dto.CreateChatRequest;
import com.example.chatservice.dto.SendMessageRequest;
import com.example.chatservice.service.ChatService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
public class ChatController {

    private final ChatService chatService;

    public ChatController(ChatService chatService) {
        this.chatService = chatService;
    }

    @GetMapping("/chats")
    public ResponseEntity<List<Map<String, Object>>> getChats(
            @RequestHeader("X-User-Id") Long userId
    ) {
        return ResponseEntity.ok(chatService.getChats(userId));
    }

    @GetMapping("/chats/{chatId}/messages")
    public ResponseEntity<List<Map<String, Object>>> getMessages(
            @RequestHeader("X-User-Id") Long userId,
            @PathVariable("chatId") Long chatId
    ) {
        return ResponseEntity.ok(chatService.getMessages(userId, chatId));
    }

    @PostMapping("/chats/{chatId}/messages")
    public ResponseEntity<Map<String, Object>> sendMessage(
            @RequestHeader("X-User-Id") Long userId,
            @PathVariable("chatId") Long chatId,
            @Valid @RequestBody SendMessageRequest request
    ) {
        return ResponseEntity.ok(chatService.sendMessage(userId, chatId, request));
    }

    @PostMapping("/internal/chats")
    public ResponseEntity<Map<String, Object>> createInternal(
            @Valid @RequestBody CreateChatRequest request
    ) {
        return ResponseEntity.ok(chatService.createOrGet(request));
    }

    @GetMapping("/internal/chats/statistics")
    public ResponseEntity<Map<String, Object>> statistics() {
        return ResponseEntity.ok(chatService.statistics());
    }
}