package com.ethicalengine.core.repository;

import com.ethicalengine.core.domain.DecisionSnapshot;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface DecisionSnapshotRepository extends JpaRepository<DecisionSnapshot, Long> {
    List<DecisionSnapshot> findByDecisionId(Long decisionId);
}
