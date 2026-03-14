package com.ethicalengine.core.service;

import com.ethicalengine.core.domain.Decision;
import com.ethicalengine.core.domain.OutcomeNode;
import com.ethicalengine.core.domain.ValueProfile;
import com.ethicalengine.core.dto.response.SimulationResult;
import com.ethicalengine.core.repository.DecisionRepository;
import com.ethicalengine.core.repository.OutcomeNodeRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;
import java.util.Random;

@Service
@RequiredArgsConstructor
public class SimulationService {

    private final DecisionRepository decisionRepository;
    private final OutcomeNodeRepository outcomeNodeRepository;
    private final Random random = new Random();

    @Transactional(readOnly = true)
    public SimulationResult runMonteCarlo(Long decisionId, List<Long> pathNodeIds, int iterations) {
        Decision decision = decisionRepository.findById(decisionId)
                .orElseThrow(() -> new IllegalArgumentException("Decision not found"));
        ValueProfile profile = decision.getValueProfile();

        List<OutcomeNode> path = outcomeNodeRepository.findAllById(pathNodeIds);
        
        List<Double> scores = new ArrayList<>();
        double sum = 0;
        for (int i = 0; i < iterations; i++) {
            double score = simulatePath(path, profile);
            scores.add(score);
            sum += score;
        }

        double mean = sum / iterations;
        double sqSum = 0;
        for (double s : scores) sqSum += Math.pow(s - mean, 2);
        double stdDev = Math.sqrt(sqSum / iterations);

        return SimulationResult.builder()
                .meanScore(mean)
                .standardDeviation(stdDev)
                .confidenceIntervalUpper(mean + (1.96 * stdDev))
                .confidenceIntervalLower(mean - (1.96 * stdDev))
                .distribution(scores.stream().limit(100).toList())
                .riskMetrics(java.util.Map.of("volatility", mean != 0 ? stdDev / mean : 0))
                .build();
    }

    private double simulatePath(List<OutcomeNode> path, ValueProfile profile) {
        double totalScore = 0;
        double noiseFactor = 0.2;

        for (OutcomeNode node : path) {
            double fin = node.getFinancialImpact() * (1 + random.nextGaussian() * noiseFactor);
            double men = node.getMentalHealthImpact() * (1 + random.nextGaussian() * noiseFactor);
            double tim = node.getFreeTimeImpact() * (1 + random.nextGaussian() * noiseFactor);
            double mor = node.getMoralImpact() * (1 + random.nextGaussian() * noiseFactor);

            totalScore += (fin * profile.getFinancialWeight()) +
                         (men * profile.getMentalHealthWeight()) +
                         (tim * profile.getFreeTimeWeight()) +
                         (mor * profile.getMoralWeight());
        }
        return totalScore;
    }
}
