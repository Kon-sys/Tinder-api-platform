package com.example.notificationservice.repository;

import com.example.notificationservice.model.UserNotification;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface UserNotificationRepository extends JpaRepository<UserNotification, Long> {
    List<UserNotification> findAllByUserIdOrderByCreatedAtDesc(Long userId);
    long countByUserIdAndRead(Long userId, Boolean read);
}
