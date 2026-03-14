package com.ethicalengine.core.controller;

import com.ethicalengine.core.dto.request.SharingRequest;
import com.ethicalengine.core.service.DecisionEngineService;
import com.ethicalengine.core.domain.Decision;
import com.ethicalengine.core.repository.DecisionRepository;
import com.ethicalengine.core.exception.ResourceNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.Collections;
import java.util.Map;

@RestController
@RequestMapping("/api/export")
@RequiredArgsConstructor
public class ExportController {

    private final DecisionEngineService decisionEngineService;
    private final DecisionRepository decisionRepository;

    @PostMapping("/{decisionId}/share")
    public ResponseEntity<Map<String, String>> toggleSharing(
            @PathVariable("decisionId") Long decisionId,
            @RequestBody SharingRequest request,
            Authentication authentication
    ) {
        validateOwnership(decisionId, authentication);
        String token = decisionEngineService.toggleSharing(decisionId, request.isPublic());
        return ResponseEntity.ok(Collections.singletonMap("sharingToken", token));
    }

    @GetMapping("/{decisionId}/dossier")
    public ResponseEntity<Map<String, String>> getDossier(
            @PathVariable("decisionId") Long decisionId,
            Authentication authentication
    ) {
        validateOwnership(decisionId, authentication);
        String dossier = decisionEngineService.generateFullDossier(decisionId);
        return ResponseEntity.ok(Collections.singletonMap("dossier", dossier));
    }

    private void validateOwnership(Long decisionId, Authentication authentication) {
        Decision decision = decisionRepository.findById(decisionId)
                .orElseThrow(() -> new ResourceNotFoundException("Decision not found"));
        if (!decision.getUser().getEmail().equals(authentication.getName())) {
            throw new RuntimeException("Access denied: You do not own this decision");
        }
    }
}
