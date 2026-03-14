package com.ethicalengine.core.dto.request;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import lombok.Data;

@Data
public class ValueProfileDTO {
    @Min(0) @Max(1)
    private double financialWeight;
    
    @Min(0) @Max(1)
    private double mentalHealthWeight;
    
    @Min(0) @Max(1)
    private double freeTimeWeight;
    
    @Min(0) @Max(1)
    private double moralWeight;
}
