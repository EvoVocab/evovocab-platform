package com.evovocab.study_session.infrastructure.adapter.out.persistence;

import java.time.Instant;
import java.util.List;
import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface StudySessionRepository extends JpaRepository<StudySessionEntity, UUID> {
    @Query(
        value = """
        SELECT session.id AS id,
               (SELECT COUNT(word.id) FROM SessionWordEntity word
                WHERE word.studySession.id = session.id AND word.chainFinishedAt IS NOT NULL) AS completedCount,
               session.actualSize AS actualSize,
               session.status AS status,
               session.completedAt AS completedAt,
               session.pausedAt AS pausedAt,
               session.createdAt AS createdAt
        FROM StudySessionEntity session
        WHERE session.account.id = :accountId
          AND session.deletedAt IS NULL
          AND (:statuses IS NULL OR session.status IN :statuses)
          AND (:createdFrom IS NULL OR session.createdAt >= :createdFrom)
          AND (:createdBefore IS NULL OR session.createdAt < :createdBefore)
        """,
        countQuery = """
        SELECT COUNT(session)
        FROM StudySessionEntity session
        WHERE session.account.id = :accountId
          AND session.deletedAt IS NULL
          AND (:statuses IS NULL OR session.status IN :statuses)
          AND (:createdFrom IS NULL OR session.createdAt >= :createdFrom)
          AND (:createdBefore IS NULL OR session.createdAt < :createdBefore)
        """
    )
    Page<StudySessionSummary> findActiveSessions(
        @Param("accountId") UUID accountId,
        @Param("statuses") List<String> statuses,
        @Param("createdFrom") Instant createdFrom,
        @Param("createdBefore") Instant createdBefore,
        Pageable pageable
    );
}
