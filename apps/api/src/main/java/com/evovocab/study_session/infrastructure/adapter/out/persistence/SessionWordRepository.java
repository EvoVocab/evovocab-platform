package com.evovocab.study_session.infrastructure.adapter.out.persistence;

import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface SessionWordRepository extends JpaRepository<SessionWordEntity, UUID> {
    @Query(
        """
        SELECT COUNT(sessionWord)
        FROM SessionWordEntity sessionWord
        WHERE sessionWord.studySession.id = :sessionId
          AND sessionWord.chainFinishedAt IS NOT NULL
        """
    )
    long countCompletedBySessionId(@Param("sessionId") UUID sessionId);
}
