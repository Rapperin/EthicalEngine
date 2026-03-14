package com.ethicalengine.core.domain;

import jakarta.persistence.Embeddable;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Embeddable
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ValueWeights {
    private double financialWeight;
    private double mentalHealthWeight;
    private double freeTimeWeight;
    private double moralWeight;
}
