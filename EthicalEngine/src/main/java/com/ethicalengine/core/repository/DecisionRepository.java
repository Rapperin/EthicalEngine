package com.ethicalengine.core.repository;

import com.ethicalengine.core.domain.Decision;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface DecisionRepository extends JpaRepository<Decision, Long> {
    List<Decision> findByUserId(Long userId);
    java.util.Optional<Decision> findBySharingToken(String token);
}
