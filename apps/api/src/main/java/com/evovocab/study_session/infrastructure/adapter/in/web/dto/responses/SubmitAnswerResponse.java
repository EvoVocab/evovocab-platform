package com.evovocab.study_session.infrastructure.adapter.in.web.dto.responses;

import com.evovocab.study_session.infrastructure.adapter.in.web.dto.SessionAnswerAttemptResponse;
import java.time.Instant;

public record SubmitAnswerResponse(
    boolean isCorrect,
    String correctAnswer,
    SessionAnswerAttemptResponse attempt,
    SessionAnswerAttemptResponse nextAttempt,
    SessionState session
) {
    public record SessionState(String status, int actualWordCount, int currentQueueIndex, Instant completedAt) {}
}
