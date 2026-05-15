package com.example.swipeservice.repository;

import com.example.swipeservice.model.SwipeAction;
import com.example.swipeservice.model.SwipeType;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface SwipeActionRepository extends JpaRepository<SwipeAction, Long> {
    Optional<SwipeAction> findByActorUserIdAndTargetUserId(Long actorUserId, Long targetUserId);
    boolean existsByActorUserIdAndTargetUserIdAndType(Long actorUserId, Long targetUserId, SwipeType type);
    List<SwipeAction> findAllByActorUserId(Long actorUserId);
    List<SwipeAction> findAllByTargetUserIdAndType(Long targetUserId, SwipeType type);
    long countByType(SwipeType type);
}
