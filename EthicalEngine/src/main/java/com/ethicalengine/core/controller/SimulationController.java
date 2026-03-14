package com.ethicalengine.core.controller;

import com.ethicalengine.core.dto.response.SimulationResult;
import com.ethicalengine.core.service.SimulationService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/simulations")
@RequiredArgsConstructor
public class SimulationController {

    private final SimulationService simulationService;

    @PostMapping("/{decisionId}/run")
    public ResponseEntity<SimulationResult> runSimulation(
            @PathVariable("decisionId") Long decisionId,
            @RequestBody List<Long> pathNodeIds,
            @RequestParam(name = "iterations", defaultValue = "1000") int iterations
    ) {
        return ResponseEntity.ok(simulationService.runMonteCarlo(decisionId, pathNodeIds, iterations));
    }
}
