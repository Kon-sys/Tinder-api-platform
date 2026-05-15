package com.example.chatservice.repository;

import com.example.chatservice.model.Chat;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ChatRepository extends JpaRepository<Chat, Long> {
    Optional<Chat> findByMatchId(Long matchId);
    List<Chat> findAllByUserLowIdOrUserHighIdOrderByUpdatedAtDesc(Long userLowId, Long userHighId);
}
