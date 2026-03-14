package com.ethicalengine.core.dto.response;

import com.ethicalengine.core.domain.OutcomeNode;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class EvaluationResult {
    private double totalScore;
    private String bestMoveName;
    private List<MoveInfo> moves; // All top-level nodes with their path scores
    private List<OutcomeNode> optimalPath;

    @Data
    @AllArgsConstructor
    @NoArgsConstructor
    public static class MoveInfo {
        private Long id;
        private String name;
        private double score;
        private List<String> path;
    }
}
