package com.ethicalengine.core.dto.request;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class AddNodeDTO {
    @NotBlank(message = "Node name is required")
    private String name;
    
    private String description;

    @Min(-10) @Max(10)
    private double financialImpact;
    
    @Min(-10) @Max(10)
    private double mentalHealthImpact;
    
    @Min(-10) @Max(10)
    private double freeTimeImpact;
    
    @Min(-10) @Max(10)
    private double moralImpact;
}
