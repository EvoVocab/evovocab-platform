package com.evovocab.study_session.infrastructure.adapter.out.persistence;

import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface SessionWordRepository extends JpaRepository<SessionWordEntity, UUID> {}
