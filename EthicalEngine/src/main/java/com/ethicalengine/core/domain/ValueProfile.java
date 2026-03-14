package com.ethicalengine.core.domain;

import jakarta.persistence.*;
import lombok.*;

import com.fasterxml.jackson.annotation.JsonIgnore;

@Entity
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ValueProfile {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Weights normally between 0.0 and 1.0 summing up to 1.0, or used as independent multipliers.
    private double financialWeight;
    private double mentalHealthWeight;
    private double freeTimeWeight;
    private double moralWeight;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id")
    @JsonIgnore
    private User user;

}
