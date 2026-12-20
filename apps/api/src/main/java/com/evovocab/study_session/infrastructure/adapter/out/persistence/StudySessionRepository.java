package com.evovocab.study_session.infrastructure.adapter.out.persistence;

import jakarta.persistence.LockModeType;
import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface StudySessionRepository extends JpaRepository<StudySessionEntity, UUID> {
    @Query(
        """
        SELECT session
        FROM StudySessionEntity session
        WHERE session.id = :sessionId
          AND session.account.id = :accountId
          AND session.deletedAt IS NULL
        """
    )
    Optional<StudySessionEntity> findActiveByIdAndAccountId(
        @Param("sessionId") UUID sessionId,
        @Param("accountId") UUID accountId
    );

    @Query(
        """
        SELECT session
        FROM StudySessionEntity session
        WHERE session.id = :sessionId
          AND session.account.id = :accountId
          AND session.deletedAt IS NULL
        """
    )
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    Optional<StudySessionEntity> findActiveByIdAndAccountIdForUpdate(
        @Param("sessionId") UUID sessionId,
        @Param("accountId") UUID accountId
    );

    @Query(
        value = """
        SELECT session.id AS sessionId,
               session.completedAt AS completedAt,
               session.status AS status,
               session.targetSize AS targetWordCount,
               (SELECT COUNT(attempt.id) FROM QuestionAttemptEntity attempt
                WHERE attempt.sessionWord.studySession.id = session.id) AS actualWordCount,
               (SELECT COUNT(word.id) FROM SessionWordEntity word
                WHERE word.studySession.id = session.id AND word.chainFinishedAt IS NOT NULL) AS completedWordCount,
               COALESCE((SELECT MIN(attempt.queueOrder) FROM QuestionAttemptEntity attempt
                         WHERE attempt.sessionWord.studySession.id = session.id
                           AND attempt.answeredAt IS NULL), session.actualSize) AS currentQueueIndex,
               session.createdAt AS createdAt,
               session.updatedAt AS updatedAt,
               session.pausedAt AS pausedAt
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
