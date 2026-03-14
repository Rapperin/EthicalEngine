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
public class Decision {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String name;
    private String description;

    @OneToMany(mappedBy = "decision", cascade = CascadeType.ALL, orphanRemoval = true)
    @Builder.Default
    private List<OutcomeNode> rootNodes = new ArrayList<>();

    // The user's specific values for evaluating this decision
    @ManyToOne(cascade = CascadeType.ALL)
    @JoinColumn(name = "value_profile_id")
    private ValueProfile valueProfile;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id")
    @JsonIgnore
    private User user;

    private String sharingToken;
    private boolean isPublic;

    public void addRootNode(OutcomeNode node) {
        rootNodes.add(node);
        node.setDecision(this);
    }
    
    public void removeRootNode(OutcomeNode node) {
        rootNodes.remove(node);
        node.setDecision(null);
    }
}
