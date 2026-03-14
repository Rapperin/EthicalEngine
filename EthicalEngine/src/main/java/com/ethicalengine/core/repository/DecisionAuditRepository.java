package com.ethicalengine.core.repository;

import com.ethicalengine.core.domain.DecisionAudit;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface DecisionAuditRepository extends JpaRepository<DecisionAudit, Long> {
    List<DecisionAudit> findByDecisionIdOrderByTimestampDesc(Long decisionId);
}
