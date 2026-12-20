package com.evovocab.study_session.infrastructure.adapter.out.persistence;

import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface QuestionAttemptRepository extends JpaRepository<QuestionAttemptEntity, UUID> {
    @Query(
        """
        SELECT attempt
        FROM QuestionAttemptEntity attempt
        WHERE attempt.sessionWord.studySession.id IN :sessionIds
        ORDER BY attempt.queueOrder ASC, attempt.attemptNumber ASC
        """
    )
    List<QuestionAttemptEntity> findAttemptsBySessionIds(@Param("sessionIds") List<UUID> sessionIds);

    @Query("SELECT questionFormat FROM QuestionFormatEntity questionFormat WHERE questionFormat.format = :format")
    Optional<QuestionFormatEntity> findByFormat(@Param("format") String format);

    @Query(
        """
        SELECT attempt
        FROM QuestionAttemptEntity attempt
        WHERE attempt.id = :attemptId
          AND attempt.sessionWord.studySession.id = :sessionId
        """
    )
    Optional<QuestionAttemptEntity> findByIdAndSessionId(
        @Param("attemptId") UUID attemptId,
        @Param("sessionId") UUID sessionId
    );

    @Query(
        """
        SELECT attempt
        FROM QuestionAttemptEntity attempt
        WHERE attempt.sessionWord.studySession.id = :sessionId
          AND attempt.answeredAt IS NULL
        ORDER BY attempt.queueOrder ASC, attempt.attemptNumber ASC
        """
    )
    List<QuestionAttemptEntity> findUnansweredBySessionId(@Param("sessionId") UUID sessionId);

    @Query(
        """
        SELECT COALESCE(MAX(attempt.queueOrder), -1)
        FROM QuestionAttemptEntity attempt
        WHERE attempt.sessionWord.studySession.id = :sessionId
        """
    )
    int findMaxQueueOrderBySessionId(@Param("sessionId") UUID sessionId);
}
