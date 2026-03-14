package com.ethicalengine.core.service;

import com.ethicalengine.core.domain.Decision;
import com.ethicalengine.core.domain.OutcomeNode;
import com.ethicalengine.core.domain.ValueWeights;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.*;

@Service
@RequiredArgsConstructor
public class SensitivityService {

    private final DecisionEngineService decisionEngineService;

    /**
     * Identifies "Bifurcation Points" - nodes where a small change in impact 
     * results in a change of the optimal path.
     */
    public Map<Long, String> analyzeSensitivity(Decision decision, ValueWeights weights) {
        Map<Long, String> bifurcationPoints = new HashMap<>();
        
        // Baseline optimal path
        List<Long> baselinePath = decisionEngineService.evaluateDecision(decision.getId()).getOptimalPath().stream()
                .map(OutcomeNode::getId).toList();
        if (baselinePath.isEmpty()) return bifurcationPoints;

        // Iterate through all nodes in the tree
        traverseAndTest(decision.getRootNodes(), weights, baselinePath, bifurcationPoints);

        return bifurcationPoints;
    }

    private void traverseAndTest(List<OutcomeNode> nodes, ValueWeights weights, List<Long> baselinePath, Map<Long, String> results) {
        if (nodes == null) return;

        for (OutcomeNode node : nodes) {
            // Sensitivity test: increase each impact by 10% and see if optimal path changes
            if (isBifurcationNode(node, weights, baselinePath)) {
                results.put(node.getId(), "High Sensitivity to Impact Variance");
            }
            traverseAndTest(node.getChildren(), weights, baselinePath, results);
        }
    }

    private boolean isBifurcationNode(OutcomeNode node, ValueWeights weights, List<Long> baselinePath) {
        double[] factors = {0.9, 1.1};
        for (double factor : factors) {
            if (testPerturbation(node, "financial", factor, baselinePath)) return true;
            if (testPerturbation(node, "mental", factor, baselinePath)) return true;
            if (testPerturbation(node, "time", factor, baselinePath)) return true;
            if (testPerturbation(node, "moral", factor, baselinePath)) return true;
        }
        return false;
    }

    private boolean testPerturbation(OutcomeNode node, String dimension, double factor, List<Long> baselinePath) {
        double original = 0;
        switch (dimension) {
            case "financial": original = node.getFinancialImpact(); node.setFinancialImpact(original * factor); break;
            case "mental": original = node.getMentalHealthImpact(); node.setMentalHealthImpact(original * factor); break;
            case "time": original = node.getFreeTimeImpact(); node.setFreeTimeImpact(original * factor); break;
            case "moral": original = node.getMoralImpact(); node.setMoralImpact(original * factor); break;
        }

        List<Long> newPath = decisionEngineService.evaluateDecision(node.getDecision().getId()).getOptimalPath().stream()
                .map(OutcomeNode::getId).toList();

        // Reset
        switch (dimension) {
            case "financial": node.setFinancialImpact(original); break;
            case "mental": node.setMentalHealthImpact(original); break;
            case "time": node.setFreeTimeImpact(original); break;
            case "moral": node.setMoralImpact(original); break;
        }

        return !newPath.equals(baselinePath);
    }
}
