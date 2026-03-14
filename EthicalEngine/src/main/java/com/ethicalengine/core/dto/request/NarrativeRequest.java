package com.ethicalengine.core.dto.request;

import lombok.Data;
import java.util.List;

@Data
public class NarrativeRequest {
    private List<Long> nodeIds;
}
