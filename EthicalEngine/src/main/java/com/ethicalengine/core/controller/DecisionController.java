package com.ethicalengine.core.controller;

import com.ethicalengine.core.domain.Decision;
import com.ethicalengine.core.domain.OutcomeNode;
import com.ethicalengine.core.domain.ValueProfile;
import com.ethicalengine.core.dto.response.EvaluationResult;
import com.ethicalengine.core.dto.request.CreateDecisionDTO;
import com.ethicalengine.core.dto.request.AddNodeDTO;
import com.ethicalengine.core.dto.request.ValueProfileDTO;
import com.ethicalengine.core.repository.DecisionRepository;
import com.ethicalengine.core.repository.OutcomeNodeRepository;
import com.ethicalengine.core.service.DecisionEngineService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;


import jakarta.validation.Valid;
import java.util.List;

@RestController
@RequestMapping("/api/decisions")
@RequiredArgsConstructor
public class DecisionController {

    private final DecisionRepository decisionRepository;
    private final OutcomeNodeRepository outcomeNodeRepository;
    private final DecisionEngineService decisionEngineService;
    private final com.ethicalengine.core.repository.UserRepository userRepository;

    @PostMapping
    public ResponseEntity<Decision> createDecision(
            @Valid @RequestBody CreateDecisionDTO dto,
            org.springframework.security.core.Authentication authentication
    ) {
        String email = authentication.getName();
        com.ethicalengine.core.domain.User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new com.ethicalengine.core.exception.ResourceNotFoundException("User not found"));

        Decision decision = new Decision();
        decision.setName(dto.getName());
        decision.setDescription(dto.getDescription());
        decision.setUser(user);
        
        Decision saved = decisionRepository.save(decision);
        return ResponseEntity.ok(saved);
    }

    @GetMapping("/{id}")
    public ResponseEntity<Decision> getDecision(
            @PathVariable("id") Long id,
            org.springframework.security.core.Authentication authentication
    ) {
        com.ethicalengine.core.domain.User user = userRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new com.ethicalengine.core.exception.ResourceNotFoundException("User not found"));

        return decisionRepository.findById(id)
                .filter(decision -> decision.getUser() != null && decision.getUser().getId().equals(user.getId()))
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping("/{id}/nodes")
    public ResponseEntity<OutcomeNode> addNode(
            @PathVariable("id") Long id, 
            @RequestParam(value = "parentId", required = false) Long parentId, 
            @Valid @RequestBody AddNodeDTO dto,
            org.springframework.security.core.Authentication authentication
    ) {
        com.ethicalengine.core.domain.User user = userRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new com.ethicalengine.core.exception.ResourceNotFoundException("User not found"));

        Decision decision = decisionRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Decision not found"));

        if (decision.getUser() == null || !decision.getUser().getId().equals(user.getId())) {
            return ResponseEntity.status(403).build();
        }

        OutcomeNode node = new OutcomeNode();
        node.setName(dto.getName());
        node.setDescription(dto.getDescription());
        node.setFinancialImpact(dto.getFinancialImpact());
        node.setMentalHealthImpact(dto.getMentalHealthImpact());
        node.setFreeTimeImpact(dto.getFreeTimeImpact());
        node.setMoralImpact(dto.getMoralImpact());
        node.setDecision(decision);

        if (parentId == null) {
            decision.addRootNode(node);
        } else {
            OutcomeNode parent = outcomeNodeRepository.findById(parentId)
                    .orElseThrow(() -> new IllegalArgumentException("Parent node not found"));
            // Enforce parentId belongs to the same decision tree
            if (parent.getDecision() == null || !parent.getDecision().getId().equals(decision.getId())) {
                return ResponseEntity.status(400).build();
            }
            parent.addChild(node);
        }

        outcomeNodeRepository.save(node);
        return ResponseEntity.ok(node);
    }

    @PostMapping("/{id}/profile")
    public ResponseEntity<Decision> setValueProfile(
            @PathVariable("id") Long id, 
            @Valid @RequestBody ValueProfileDTO dto,
            org.springframework.security.core.Authentication authentication
    ) {
        com.ethicalengine.core.domain.User user = userRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new com.ethicalengine.core.exception.ResourceNotFoundException("User not found"));

        Decision decision = decisionRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Decision not found"));
        
        if (decision.getUser() == null || !decision.getUser().getId().equals(user.getId())) {
            return ResponseEntity.status(403).build();
        }

        ValueProfile profile = decision.getValueProfile();
        if (profile == null) {
            profile = new ValueProfile();
        }
        profile.setFinancialWeight(dto.getFinancialWeight());
        profile.setMentalHealthWeight(dto.getMentalHealthWeight());
        profile.setFreeTimeWeight(dto.getFreeTimeWeight());
        profile.setMoralWeight(dto.getMoralWeight());

        decision.setValueProfile(profile);
        Decision saved = decisionRepository.save(decision);
        
        return ResponseEntity.ok(saved);
    }

    @GetMapping("/{id}/evaluate")
    public ResponseEntity<EvaluationResult> evaluate(
            @PathVariable("id") Long id,
            org.springframework.security.core.Authentication authentication
    ) {
        com.ethicalengine.core.domain.User user = userRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new com.ethicalengine.core.exception.ResourceNotFoundException("User not found"));

        Decision decision = decisionRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Decision not found"));
        
        if (decision.getUser() == null || !decision.getUser().getId().equals(user.getId())) {
            return ResponseEntity.status(403).build();
        }

        EvaluationResult result = decisionEngineService.evaluateDecision(id);
        return ResponseEntity.ok(result);
    }

    @GetMapping
    public ResponseEntity<List<Decision>> getUserDecisions(
            org.springframework.security.core.Authentication authentication
    ) {
        String email = authentication.getName();
        com.ethicalengine.core.domain.User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new com.ethicalengine.core.exception.ResourceNotFoundException("User not found"));

        List<Decision> decisions = decisionRepository.findByUserId(user.getId());
        return ResponseEntity.ok(decisions);
    }

    @GetMapping("/shared/{token}")
    public ResponseEntity<Decision> getSharedDecision(@PathVariable("token") String token) {
        Decision decision = decisionRepository.findBySharingToken(token)
                .orElseThrow(() -> new com.ethicalengine.core.exception.ResourceNotFoundException("Shared decision not found"));
        
        if (!decision.isPublic()) {
            throw new RuntimeException("This decision is no longer public.");
        }
        
        return ResponseEntity.ok(decision);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteDecision(
            @PathVariable("id") Long id,
            org.springframework.security.core.Authentication authentication
    ) {
        com.ethicalengine.core.domain.User user = userRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new RuntimeException("User not found"));

        Decision decision = decisionRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Decision not found"));

        if (decision.getUser() == null || !decision.getUser().getId().equals(user.getId())) {
            return ResponseEntity.status(403).build();
        }

        decisionRepository.delete(decision);
        return ResponseEntity.noContent().build();
    }
}
