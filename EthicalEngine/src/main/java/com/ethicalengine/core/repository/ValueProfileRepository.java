package com.ethicalengine.core.repository;

import com.ethicalengine.core.domain.ValueProfile;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface ValueProfileRepository extends JpaRepository<ValueProfile, Long> {
}
