package com.ethicalengine.core.controller;

import com.ethicalengine.core.domain.Decision;
import com.ethicalengine.core.domain.User;
import com.ethicalengine.core.dto.request.CreateDecisionDTO;
import com.ethicalengine.core.repository.DecisionRepository;
import com.ethicalengine.core.repository.UserRepository;
import com.ethicalengine.core.service.DecisionEngineService;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.web.servlet.MockMvc;

import java.util.Optional;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultHandlers.print;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
public class DecisionControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private DecisionRepository decisionRepository;

    @MockBean
    private UserRepository userRepository;

    @MockBean
    private DecisionEngineService decisionEngineService;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    @WithMockUser(username = "test@example.com")
    void shouldCreateDecision() throws Exception {
        User user = User.builder().id(1L).email("test@example.com").build();
        CreateDecisionDTO dto = new CreateDecisionDTO();
        dto.setName("Test Decision");
        
        when(userRepository.findByEmail("test@example.com")).thenReturn(Optional.of(user));
        when(decisionRepository.save(any(Decision.class))).thenAnswer(i -> i.getArguments()[0]);

        mockMvc.perform(post("/api/decisions")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(dto)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("Test Decision"));
    }

    @Test
    @WithMockUser(username = "test@example.com")
    void shouldNotGetOtherUsersDecision() throws Exception {
        User owner = User.builder().id(1L).email("owner@example.com").build();
        User otherUser = User.builder().id(2L).email("test@example.com").build();
        Decision decision = Decision.builder().id(100L).user(owner).name("Private").build();

        when(userRepository.findByEmail("test@example.com")).thenReturn(Optional.of(otherUser));
        when(decisionRepository.findById(100L)).thenReturn(Optional.of(decision));

        mockMvc.perform(get("/api/decisions/100"))
                .andDo(print())
                .andExpect(status().isNotFound());
    }
}
