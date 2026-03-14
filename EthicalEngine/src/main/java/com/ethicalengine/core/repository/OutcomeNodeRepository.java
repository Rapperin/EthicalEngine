package com.ethicalengine.core.repository;

import com.ethicalengine.core.domain.OutcomeNode;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface OutcomeNodeRepository extends JpaRepository<OutcomeNode, Long> {
    List<OutcomeNode> findByDecisionIdAndParentIsNull(Long decisionId);
}
