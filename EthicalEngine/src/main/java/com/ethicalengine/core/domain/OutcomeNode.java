package com.ethicalengine.core.domain;

import jakarta.persistence.*;
import lombok.*;
import java.util.ArrayList;
import java.util.List;
import com.fasterxml.jackson.annotation.JsonIgnore;

@Entity
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class OutcomeNode {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String name;
    private String description;

    // The impact scores of taking this path (-10 to +10)
    private double financialImpact;
    private double mentalHealthImpact;
    private double freeTimeImpact;
    private double moralImpact;

    // Hierarchy
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "parent_id")
    @JsonIgnore
    private OutcomeNode parent;

    @OneToMany(mappedBy = "parent", cascade = CascadeType.ALL, orphanRemoval = true)
    @Builder.Default
    private List<OutcomeNode> children = new ArrayList<>();

    // Which decision tree this node belongs to
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "decision_id")
    @JsonIgnore
    private Decision decision;

    public void addChild(OutcomeNode child) {
        children.add(child);
        child.setParent(this);
        child.setDecision(this.getDecision());
    }

    public void removeChild(OutcomeNode child) {
        children.remove(child);
        child.setParent(null);
        child.setDecision(null);
    }
}
