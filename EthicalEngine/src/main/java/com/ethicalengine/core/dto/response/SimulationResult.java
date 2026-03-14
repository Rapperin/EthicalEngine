package com.ethicalengine.core.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;
import java.util.Map;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SimulationResult {
    private double meanScore;
    private double standardDeviation;
    private double confidenceIntervalUpper;
    private double confidenceIntervalLower;
    private List<Double> distribution; // Buckets for the bell curve
    private Map<String, Double> riskMetrics;
}
