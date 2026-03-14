package com.ethicalengine.core.service;

import com.ethicalengine.core.domain.Decision;
import com.ethicalengine.core.domain.OutcomeNode;
import com.ethicalengine.core.domain.ValueProfile;
import com.ethicalengine.core.dto.response.EvaluationResult;
import com.ethicalengine.core.repository.DecisionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
public class DecisionEngineService {

    private final DecisionRepository decisionRepository;
    private final com.ethicalengine.core.repository.OutcomeNodeRepository outcomeNodeRepository;
    private final com.ethicalengine.core.ai.AIEstimationService aiEstimationService;
    private final AuditService auditService;

    private com.ethicalengine.core.domain.ValueWeights mapProfileToWeights(com.ethicalengine.core.domain.ValueProfile profile) {
        return com.ethicalengine.core.domain.ValueWeights.builder()
                .financialWeight(profile.getFinancialWeight())
                .mentalHealthWeight(profile.getMentalHealthWeight())
                .freeTimeWeight(profile.getFreeTimeWeight())
                .moralWeight(profile.getMoralWeight())
                .build();
    }

    @Transactional(readOnly = true)
    public String generateNarrative(Long decisionId, List<Long> nodeIds) {
        Decision decision = decisionRepository.findById(decisionId)
                .orElseThrow(() -> new IllegalArgumentException("Decision not found"));

        List<OutcomeNode> path = new ArrayList<>();
        for (Long nodeId : nodeIds) {
            OutcomeNode node = outcomeNodeRepository.findById(nodeId)
                    .orElseThrow(() -> new IllegalArgumentException("Node not found: " + nodeId));
            
            // Security check: ensure node belongs to the decision
            if (node.getDecision() == null || !node.getDecision().getId().equals(decisionId)) {
                throw new IllegalArgumentException("Node " + nodeId + " does not belong to decision " + decisionId);
            }
            path.add(node);
        }

        return aiEstimationService.generateNarrative(decision.getName(), path);
    }

    @Transactional
    public String toggleSharing(Long decisionId, boolean isPublic) {
        Decision decision = decisionRepository.findById(decisionId)
                .orElseThrow(() -> new IllegalArgumentException("Decision not found"));
        
        decision.setPublic(isPublic);
        if (isPublic && (decision.getSharingToken() == null || decision.getSharingToken().isEmpty())) {
            decision.setSharingToken(java.util.UUID.randomUUID().toString());
        }
        decisionRepository.save(decision);
        
        auditService.logEvent(decision, "SHARE", mapProfileToWeights(decision.getValueProfile()), 0.0, new ArrayList<>());
        
        return decision.getSharingToken();
    }

    @Transactional(readOnly = true)
    public String generateFullDossier(Long decisionId) {
        Decision decision = decisionRepository.findById(decisionId)
                .orElseThrow(() -> new IllegalArgumentException("Decision not found"));
        
        EvaluationResult eval = evaluateDecision(decisionId);
        
        StringBuilder report = new StringBuilder();
        report.append("# Ethical Analysis Dossier: ").append(decision.getName()).append("\n\n");
        report.append("## Executive Summary\n");
        report.append("This report outlines the neural probability mapping for the decision: **").append(decision.getName()).append("**.\n");
        report.append("Using current value weightings, the high-consensus optimal move is: **").append(eval.getBestMoveName()).append("**.\n\n");
        
        report.append("## Numerical Evaluation\n");
        report.append("- **Probability Score**: ").append(String.format("%.2f", eval.getTotalScore())).append("\n");
        report.append("- **Best Path**: ").append(String.join(" → ", eval.getOptimalPath().stream().map(n -> n.getName()).toList())).append("\n\n");
        
        report.append("## Action Matrix\n");
        for (EvaluationResult.MoveInfo move : eval.getMoves()) {
            report.append("### Move: ").append(move.getName()).append("\n");
            report.append("- **Net Impact**: ").append(String.format("%.2f", move.getScore())).append("\n");
            report.append("- **Projected Steps**: ").append(String.join(", ", move.getPath())).append("\n\n");
        }

        if (!eval.getOptimalPath().isEmpty()) {
            report.append("## Neural Projection (5-Year Narrative)\n");
            try {
                String narrative = aiEstimationService.generateNarrative(decision.getName(), eval.getOptimalPath());
                report.append(narrative).append("\n");
            } catch (Exception e) {
                report.append("> *Narrative generation failed for this export.*\n");
            }
        }
        
        report.append("\n---\n*Generated by Ethical Decision Engine v2.1 Visionary*");
        
        auditService.logEvent(decision, "EXPORT", mapProfileToWeights(decision.getValueProfile()), eval.getTotalScore(), eval.getOptimalPath());
        
        return report.toString();
    }

    @Transactional(readOnly = true)
    public EvaluationResult evaluateDecision(Long decisionId) {
        Decision decision = decisionRepository.findById(decisionId)
                .orElseThrow(() -> new IllegalArgumentException("Decision not found"));

        if (decision.getRootNodes().isEmpty()) {
            return EvaluationResult.builder()
                    .totalScore(0.0)
                    .bestMoveName("--")
                    .moves(new ArrayList<>())
                    .optimalPath(new ArrayList<>())
                    .build();
        }

        ValueProfile profile = decision.getValueProfile();
        if (profile == null) {
            // Default weights if none set
            profile = ValueProfile.builder()
                    .financialWeight(0.5).mentalHealthWeight(0.5)
                    .freeTimeWeight(0.2).moralWeight(0.1).build();
        }

        List<EvaluationResult.MoveInfo> branchResults = new ArrayList<>();
        EvaluationResult.MoveInfo bestMove = null;
        List<OutcomeNode> bestPath = new ArrayList<>();

        for (OutcomeNode rootNode : decision.getRootNodes()) {
            PathResult pathResult = findBestPath(rootNode, profile);
            
            EvaluationResult.MoveInfo moveInfo = new EvaluationResult.MoveInfo(
                    rootNode.getId(),
                    rootNode.getName(),
                    pathResult.score,
                    pathResult.path.stream().map(OutcomeNode::getName).toList()
            );
            branchResults.add(moveInfo);

            if (bestMove == null || moveInfo.getScore() > bestMove.getScore()) {
                bestMove = moveInfo;
                bestPath = pathResult.path;
            }
        }

        EvaluationResult result = EvaluationResult.builder()
                .totalScore(bestMove != null ? bestMove.getScore() : 0.0)
                .bestMoveName(bestMove != null ? bestMove.getName() : "--")
                .moves(branchResults)
                .optimalPath(bestPath)
                .build();

        auditService.logEvent(decision, "EVALUATION", mapProfileToWeights(profile), 
                result.getTotalScore(), bestPath);

        return result;
    }

    private static class PathResult {
        double score;
        List<OutcomeNode> path;
        PathResult(double score, List<OutcomeNode> path) {
            this.score = score;
            this.path = path;
        }
    }

    private PathResult findBestPath(OutcomeNode node, ValueProfile profile) {
        double nodeScore = calculateScore(node, profile);
        
        if (node.getChildren().isEmpty()) {
            List<OutcomeNode> path = new ArrayList<>();
            path.add(node);
            return new PathResult(nodeScore, path);
        }

        PathResult bestChildPath = null;
        for (OutcomeNode child : node.getChildren()) {
            PathResult childResult = findBestPath(child, profile);
            if (bestChildPath == null || childResult.score > bestChildPath.score) {
                bestChildPath = childResult;
            }
        }

        if (bestChildPath == null) {
            // Should not happen due to isEmpty check above, but for safety:
            List<OutcomeNode> path = new ArrayList<>();
            path.add(node);
            return new PathResult(nodeScore, path);
        }

        List<OutcomeNode> finalPath = new ArrayList<>();
        finalPath.add(node);
        finalPath.addAll(bestChildPath.path);
        
        return new PathResult(nodeScore + bestChildPath.score, finalPath);
    }

    private double calculateScore(OutcomeNode node, ValueProfile profile) {
        return (node.getFinancialImpact() * profile.getFinancialWeight()) +
               (node.getMentalHealthImpact() * profile.getMentalHealthWeight()) +
               (node.getFreeTimeImpact() * profile.getFreeTimeWeight()) +
               (node.getMoralImpact() * profile.getMoralWeight());
    }
}
