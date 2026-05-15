package com.example.matchservice.repository;

import com.example.matchservice.model.MatchRecord;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface MatchRecordRepository extends JpaRepository<MatchRecord, Long> {
    Optional<MatchRecord> findByUserLowIdAndUserHighId(Long userLowId, Long userHighId);
    List<MatchRecord> findAllByUserLowIdOrUserHighId(Long userLowId, Long userHighId);
}
