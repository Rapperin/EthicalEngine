package com.ethicalengine.core.controller;

import com.ethicalengine.core.domain.User;
import com.ethicalengine.core.domain.ValuePersona;
import com.ethicalengine.core.repository.UserRepository;
import com.ethicalengine.core.repository.ValuePersonaRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.ArrayList;
import java.util.List;

@RestController
@RequestMapping("/api/personas")
@RequiredArgsConstructor
public class PersonaController {

    private final ValuePersonaRepository personaRepository;
    private final UserRepository userRepository;

    @GetMapping
    public ResponseEntity<List<ValuePersona>> getAvailablePersonas(Authentication authentication) {
        List<ValuePersona> personas = new ArrayList<>(personaRepository.findByIsSystemTrue());
        
        if (authentication != null) {
            User user = userRepository.findByEmail(authentication.getName())
                    .orElseThrow(() -> new RuntimeException("User not found"));
            personas.addAll(personaRepository.findByOwnerId(user.getId()));
        }
        
        return ResponseEntity.ok(personas);
    }

    @PostMapping("/seed")
    public ResponseEntity<String> seedSystemPersonas() {
        if (personaRepository.findByIsSystemTrue().isEmpty()) {
            personaRepository.save(ValuePersona.builder()
                    .name("The Stoic")
                    .description("Prioritizes mental fortitude and time over financial gain.")
                    .financialWeight(0.2)
                    .mentalHealthWeight(0.8)
                    .freeTimeWeight(0.6)
                    .moralWeight(0.4)
                    .isSystem(true)
                    .build());

            personaRepository.save(ValuePersona.builder()
                    .name("The Venture Capitalist")
                    .description("Maximalist approach to financial impact and growth.")
                    .financialWeight(0.9)
                    .mentalHealthWeight(0.3)
                    .freeTimeWeight(0.1)
                    .moralWeight(0.2)
                    .isSystem(true)
                    .build());

            personaRepository.save(ValuePersona.builder()
                    .name("The Philanthropist")
                    .description("Balances moral impact and social good above all.")
                    .financialWeight(0.4)
                    .mentalHealthWeight(0.5)
                    .freeTimeWeight(0.3)
                    .moralWeight(0.9)
                    .isSystem(true)
                    .build());
            
            return ResponseEntity.ok("System personas seeded.");
        }
        return ResponseEntity.ok("System personas already exist.");
    }
}
