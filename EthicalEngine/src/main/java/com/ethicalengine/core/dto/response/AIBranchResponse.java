package com.ethicalengine.core.dto.response;

import lombok.Data;
import java.util.List;

@Data
public class AIBranchResponse {
    private List<NodeDTO> branches;

    @Data
    public static class NodeDTO {
        private String name;
        private String description;
        private double financialImpact;
        private double mentalHealthImpact;
        private double freeTimeImpact;
        private double moralImpact;
    }
}
