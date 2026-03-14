package com.ethicalengine.core.dto.response;

import lombok.Builder;
import lombok.Data;
import java.util.Map;

@Data
@Builder
public class SensitivityResult {
    private Map<Long, String> bifurcationPoints;
    private double overallStabilityScore;
}
