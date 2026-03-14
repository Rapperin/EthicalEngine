package com.ethicalengine.core.service;

import com.ethicalengine.core.domain.Decision;
import com.ethicalengine.core.domain.OutcomeNode;
import com.ethicalengine.core.domain.ValueProfile;
import com.ethicalengine.core.dto.response.EvaluationResult;
import com.ethicalengine.core.repository.DecisionRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.MockitoAnnotations;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.mockito.Mockito.when;

class DecisionEngineServiceTest {

    @Mock
    private DecisionRepository decisionRepository;

    @InjectMocks
    private DecisionEngineService decisionEngineService;

    @BeforeEach
    void setUp() {
        MockitoAnnotations.openMocks(this);
    }

    @Test
    void testEvaluateDecision_SimpleTree() {
        // Arrange
        ValueProfile profile = ValueProfile.builder()
                .financialWeight(0.5)
                .mentalHealthWeight(0.3)
                .freeTimeWeight(0.2)
                .moralWeight(0.0)
                .build();

        Decision decision = Decision.builder()
                .id(1L)
                .name("Quit Job?")
                .valueProfile(profile)
                .build();

        // Node A: Stay at job (Financially good, mentally bad)
        OutcomeNode stayNode = OutcomeNode.builder()
                .name("Stay")
                .financialImpact(8.0)
                .mentalHealthImpact(-5.0)
                .freeTimeImpact(-2.0)
                .moralImpact(0.0)
                .build();

        // Node B: Quit job (Financially bad, mentally good)
        OutcomeNode quitNode = OutcomeNode.builder()
                .name("Quit")
                .financialImpact(-8.0)
                .mentalHealthImpact(9.0)
                .freeTimeImpact(8.0)
                .moralImpact(0.0)
                .build();

        decision.addRootNode(stayNode);
        decision.addRootNode(quitNode);

        when(decisionRepository.findById(1L)).thenReturn(Optional.of(decision));

        // Act
        EvaluationResult result = decisionEngineService.evaluateDecision(1L);

        // Assert
        // Stay Score: (8 * 0.5) + (-5 * 0.3) + (-2 * 0.2) = 4.0 - 1.5 - 0.4 = 2.1
        // Quit Score: (-8 * 0.5) + (9 * 0.3) + (8 * 0.2) = -4.0 + 2.7 + 1.6 = 0.3
        
        assertNotNull(result);
        assertEquals(2.1, result.getTotalScore(), 0.01);
        assertEquals("Stay", result.getBestMoveName());
    }

    @Test
    void testEvaluateDecision_DeepTree() {
        // Arrange
        ValueProfile profile = ValueProfile.builder()
                .financialWeight(0.5)
                .mentalHealthWeight(0.5)
                .freeTimeWeight(0.0)
                .moralWeight(0.0)
                .build();

        Decision decision = Decision.builder()
                .id(1L)
                .name("Start Startup?")
                .valueProfile(profile)
                .build();

        OutcomeNode yesNode = OutcomeNode.builder().name("Yes").financialImpact(-5).mentalHealthImpact(-5).build(); // Score: -5
        OutcomeNode noNode = OutcomeNode.builder().name("No").financialImpact(5).mentalHealthImpact(5).build();    // Score: +5
        
        OutcomeNode yesSuccess = OutcomeNode.builder().name("Success").financialImpact(20).mentalHealthImpact(10).build(); // Score: 15
        OutcomeNode yesFail = OutcomeNode.builder().name("Fail").financialImpact(-10).mentalHealthImpact(-10).build();     // Score: -10
        
        yesNode.addChild(yesSuccess);
        yesNode.addChild(yesFail);

        decision.addRootNode(yesNode);
        decision.addRootNode(noNode);

        when(decisionRepository.findById(1L)).thenReturn(Optional.of(decision));

        // Act
        EvaluationResult result = decisionEngineService.evaluateDecision(1L);

        // Assert
        // No Path Score: +5
        // Yes Path (Success): -5 + 15 = 10
        // Yes Path (Fail): -5 - 10 = -15
        // Best path should be Yes -> Success with total score 10. Best immediate child move: "Yes"
        
        assertNotNull(result);
        assertEquals(10.0, result.getTotalScore(), 0.01);
        assertEquals("Yes", result.getBestMoveName());
    }
}
