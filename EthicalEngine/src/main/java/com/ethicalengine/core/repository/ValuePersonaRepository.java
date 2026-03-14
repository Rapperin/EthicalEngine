package com.ethicalengine.core.repository;

import com.ethicalengine.core.domain.ValuePersona;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ValuePersonaRepository extends JpaRepository<ValuePersona, Long> {
    List<ValuePersona> findByIsSystemTrue();
    List<ValuePersona> findByOwnerId(Long userId);
}
