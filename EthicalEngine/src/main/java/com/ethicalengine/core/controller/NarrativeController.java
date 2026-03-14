package com.ethicalengine.core.controller;

import com.ethicalengine.core.dto.request.NarrativeRequest;
import com.ethicalengine.core.service.DecisionEngineService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.Collections;
import java.util.Map;

@RestController
@RequestMapping("/api/narrative")
@RequiredArgsConstructor
public class NarrativeController {

    private final DecisionEngineService decisionEngineService;

    @PostMapping("/{decisionId}")
    public ResponseEntity<Map<String, String>> generateNarrative(
            @PathVariable("decisionId") Long decisionId,
            @RequestBody NarrativeRequest request,
            Authentication authentication
    ) {
        // Note: Security/Ownership check is handled inside decisionEngineService or can be added here
        String narrative = decisionEngineService.generateNarrative(decisionId, request.getNodeIds());
        return ResponseEntity.ok(Collections.singletonMap("narrative", narrative));
    }
}
