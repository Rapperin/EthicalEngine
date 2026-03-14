package com.ethicalengine.core.controller;

import com.ethicalengine.core.domain.Decision;
import com.ethicalengine.core.domain.ValueWeights;
import com.ethicalengine.core.dto.response.SensitivityResult;
import com.ethicalengine.core.repository.DecisionRepository;
import com.ethicalengine.core.service.SensitivityService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/scenario")
@RequiredArgsConstructor
public class ScenarioController {

    private final SensitivityService sensitivityService;
    private final DecisionRepository decisionRepository;

    @GetMapping("/{decisionId}/sensitivity")
    public ResponseEntity<SensitivityResult> getSensitivity(@PathVariable("decisionId") Long decisionId) {
        Decision decision = decisionRepository.findById(decisionId).orElseThrow();
        
        // Use current profile weights or default
        ValueWeights weights = ValueWeights.builder()
                .financialWeight(0.5).mentalHealthWeight(0.5).freeTimeWeight(0.2).moralWeight(0.1).build();

        Map<Long, String> bifurcationPoints = sensitivityService.analyzeSensitivity(decision, weights);
        
        return ResponseEntity.ok(SensitivityResult.builder()
                .bifurcationPoints(bifurcationPoints)
                .overallStabilityScore(100.0 - (bifurcationPoints.size() * 5.0))
                .build());
    }
}
