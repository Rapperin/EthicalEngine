package com.ethicalengine.core.domain;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "decision_audits")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DecisionAudit {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "decision_id")
    private Decision decision;

    private LocalDateTime timestamp;

    private String eventType; // e.g., "EVALUATION", "SHARE", "EXPORT", "SIMULATION"

    @Embedded
    private ValueWeights weightsAtTime;

    private Double totalScore;

    @Column(columnDefinition = "TEXT")
    private String optimalPathJson;

    private String integrityHash; // SHA-256 for provenance verification
}
