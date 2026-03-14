package com.ethicalengine.core.service;

import com.ethicalengine.core.domain.Decision;
import com.ethicalengine.core.domain.DecisionAudit;
import com.ethicalengine.core.domain.OutcomeNode;
import com.ethicalengine.core.domain.ValueWeights;
import com.ethicalengine.core.repository.DecisionAuditRepository;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class AuditService {

    private final DecisionAuditRepository auditRepository;
    private final ObjectMapper objectMapper;

    @Transactional
    public void logEvent(Decision decision, String eventType, ValueWeights weights, Double score, List<OutcomeNode> optimalPath) {
        try {
            String pathJson = objectMapper.writeValueAsString(
                optimalPath.stream().map(OutcomeNode::getName).collect(Collectors.toList())
            );

            String integrityData = decision.getId() + eventType + score + pathJson + weights.toString();
            String hash = calculateHash(integrityData);

            DecisionAudit audit = DecisionAudit.builder()
                    .decision(decision)
                    .timestamp(LocalDateTime.now())
                    .eventType(eventType)
                    .weightsAtTime(weights)
                    .totalScore(score)
                    .optimalPathJson(pathJson)
                    .integrityHash(hash)
                    .build();

            auditRepository.save(audit);
            log.info("Audit logged for decision {}: {}", decision.getId(), eventType);
        } catch (Exception e) {
            log.error("Failed to log audit event", e);
        }
    }

    private String calculateHash(String data) {
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            byte[] encodedhash = digest.digest(data.getBytes(StandardCharsets.UTF_8));
            return bytesToHex(encodedhash);
        } catch (Exception e) {
            return "HASH_ERROR";
        }
    }

    private String bytesToHex(byte[] hash) {
        StringBuilder hexString = new StringBuilder(2 * hash.length);
        for (byte b : hash) {
            String hex = Integer.toHexString(0xff & b);
            if (hex.length() == 1) hexString.append('0');
            hexString.append(hex);
        }
        return hexString.toString();
    }
}
