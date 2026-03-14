package com.ethicalengine.core.domain;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "value_personas")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ValuePersona {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name;

    private String description;

    private double financialWeight;
    private double mentalHealthWeight;
    private double freeTimeWeight;
    private double moralWeight;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id")
    private User owner;

    private boolean isSystem;
}
