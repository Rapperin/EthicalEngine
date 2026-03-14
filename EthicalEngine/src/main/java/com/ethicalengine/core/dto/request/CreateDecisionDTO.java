package com.ethicalengine.core.dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class CreateDecisionDTO {
    @NotBlank(message = "Decision name is required")
    private String name;
    private String description;
}
