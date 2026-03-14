package com.ethicalengine.core.controller;

import com.ethicalengine.core.domain.DecisionSnapshot;
import com.ethicalengine.core.domain.User;
import com.ethicalengine.core.domain.ValueWeights;
import com.ethicalengine.core.repository.DecisionRepository;
import com.ethicalengine.core.repository.DecisionSnapshotRepository;
import com.ethicalengine.core.repository.UserRepository;
import com.ethicalengine.core.service.ConsensusEngineService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/snapshots")
@RequiredArgsConstructor
public class ConsensusController {

    private final DecisionSnapshotRepository snapshotRepository;
    private final DecisionRepository decisionRepository;
    private final ConsensusEngineService consensusEngineService;
    private final UserRepository userRepository;

    @PostMapping("/{decisionId}/save")
    public ResponseEntity<DecisionSnapshot> saveSnapshot(
            @PathVariable("decisionId") Long decisionId,
            @RequestBody Map<String, Object> payload,
            Authentication authentication
    ) {
        User user = userRepository.findByEmail(authentication.getName()).orElseThrow();
        
        ValueWeights weights = ValueWeights.builder()
                .financialWeight(Double.parseDouble(payload.get("financial").toString()))
                .mentalHealthWeight(Double.parseDouble(payload.get("mental").toString()))
                .freeTimeWeight(Double.parseDouble(payload.get("time").toString()))
                .moralWeight(Double.parseDouble(payload.get("moral").toString()))
                .build();

        DecisionSnapshot snapshot = DecisionSnapshot.builder()
                .name(payload.get("name").toString())
                .description(payload.get("description").toString())
                .weights(weights)
                .decision(decisionRepository.findById(decisionId).orElseThrow())
                .creator(user)
                .build();

        return ResponseEntity.ok(snapshotRepository.save(snapshot));
    }

    @GetMapping("/{decisionId}/all")
    public ResponseEntity<List<DecisionSnapshot>> listSnapshots(@PathVariable("decisionId") Long decisionId) {
        return ResponseEntity.ok(snapshotRepository.findByDecisionId(decisionId));
    }

    @GetMapping("/{decisionId}/consensus")
    public ResponseEntity<Map<String, Object>> getConsensus(@PathVariable("decisionId") Long decisionId) {
        return ResponseEntity.ok(consensusEngineService.calculateConsensus(decisionId));
    }
}
