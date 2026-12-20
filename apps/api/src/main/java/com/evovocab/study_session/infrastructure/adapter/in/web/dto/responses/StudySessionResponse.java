package com.evovocab.study_session.infrastructure.adapter.in.web.dto.responses;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

public record StudySessionResponse(
    UUID sessionId,
    Instant completedAt,
    String status,
    int targetWordCount,
    long actualWordCount,
    long completedWordCount,
    int currentQueueIndex,
    List<SessionAnswerAttemptResponse> attempts,
    Instant createdAt,
    Instant updatedAt,
    Instant pausedAt
) {}
