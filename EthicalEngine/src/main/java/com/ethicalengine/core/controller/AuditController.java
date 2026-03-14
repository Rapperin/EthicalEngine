package com.ethicalengine.core.controller;

import com.ethicalengine.core.domain.DecisionAudit;
import com.ethicalengine.core.repository.DecisionAuditRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/audit")
@RequiredArgsConstructor
public class AuditController {

    private final DecisionAuditRepository auditRepository;

    @GetMapping("/{decisionId}")
    public ResponseEntity<List<DecisionAudit>> getHistory(@PathVariable("decisionId") Long decisionId) {
        return ResponseEntity.ok(auditRepository.findByDecisionIdOrderByTimestampDesc(decisionId));
    }
}
