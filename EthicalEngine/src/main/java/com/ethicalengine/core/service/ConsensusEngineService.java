package com.ethicalengine.core.service;

import com.ethicalengine.core.domain.Decision;
import com.ethicalengine.core.domain.DecisionSnapshot;
import com.ethicalengine.core.domain.OutcomeNode;
import com.ethicalengine.core.domain.ValueWeights;
import com.ethicalengine.core.dto.response.EvaluationResult;
import com.ethicalengine.core.repository.DecisionRepository;
import com.ethicalengine.core.repository.DecisionSnapshotRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;

@Service
@RequiredArgsConstructor
public class ConsensusEngineService {

    private final DecisionRepository decisionRepository;
    private final DecisionSnapshotRepository snapshotRepository;

    @Transactional(readOnly = true)
    public Map<String, Object> calculateConsensus(Long decisionId) {
        Decision decision = decisionRepository.findById(decisionId)
                .orElseThrow(() -> new IllegalArgumentException("Decision not found"));
        
        List<DecisionSnapshot> snapshots = snapshotRepository.findByDecisionId(decisionId);
        if (snapshots.isEmpty()) {
            throw new IllegalStateException("At least one snapshot is required for consensus analysis");
        }

        // 1. Evaluate for each snapshot
        Map<Long, List<EvaluationResult.MoveInfo>> profileEvaluations = new HashMap<>();
        for (DecisionSnapshot snapshot : snapshots) {
            // We use the EngineService but override with snapshot weights
            profileEvaluations.put(snapshot.getId(), evaluateWithWeights(decision, snapshot.getWeights()));
        }

        // 2. Find the "Best-of-All" move
        // Strategy: Maximize the minimum score across all stakeholders (Nash Equilibrium simplified)
        Map<String, Double> moveMinScores = new HashMap<>();
        Map<String, Double> moveAvgScores = new HashMap<>();
        
        Set<String> allMoveNames = new HashSet<>();
        profileEvaluations.values().forEach(list -> list.forEach(m -> allMoveNames.add(m.getName())));

        for (String moveName : allMoveNames) {
            double min = Double.MAX_VALUE;
            double sum = 0;
            int count = 0;
            
            for (List<EvaluationResult.MoveInfo> evaluations : profileEvaluations.values()) {
                Optional<EvaluationResult.MoveInfo> match = evaluations.stream()
                        .filter(m -> m.getName().equals(moveName))
                        .findFirst();
                
                if (match.isPresent()) {
                    double score = match.get().getScore();
                    min = Math.min(min, score);
                    sum += score;
                    count++;
                }
            }
            
            if (count > 0) {
                moveMinScores.put(moveName, min);
                moveAvgScores.put(moveName, sum / count);
            }
        }

        String consensusMove = moveMinScores.entrySet().stream()
                .max(Map.Entry.comparingByValue())
                .map(Map.Entry::getKey)
                .orElse("Unavailable");

        return Map.of(
            "consensusMove", consensusMove,
            "minScores", moveMinScores,
            "avgScores", moveAvgScores,
            "profileCount", snapshots.size()
        );
    }

    private List<EvaluationResult.MoveInfo> evaluateWithWeights(Decision decision, ValueWeights weights) {
        // Logic similar to DecisionEngineService.evaluateDecision but uses custom weights
        List<EvaluationResult.MoveInfo> results = new ArrayList<>();
        for (OutcomeNode root : decision.getRootNodes()) {
            double score = calculateRecursiveScore(root, weights);
            results.add(new EvaluationResult.MoveInfo(root.getId(), root.getName(), score, List.of(root.getName())));
        }
        results.sort((a, b) -> Double.compare(b.getScore(), a.getScore()));
        return results;
    }

    private double calculateRecursiveScore(OutcomeNode node, ValueWeights weights) {
        double score = (node.getFinancialImpact() * weights.getFinancialWeight()) +
                      (node.getMentalHealthImpact() * weights.getMentalHealthWeight()) +
                      (node.getFreeTimeImpact() * weights.getFreeTimeWeight()) +
                      (node.getMoralImpact() * weights.getMoralWeight());

        if (node.getChildren() != null) {
            for (OutcomeNode child : node.getChildren()) {
                score += calculateRecursiveScore(child, weights);
            }
        }
        return score;
    }
}
