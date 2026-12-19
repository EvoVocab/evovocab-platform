package com.evovocab.study_session.infrastructure.adapter.out.persistence;

import java.time.Instant;
import java.util.UUID;

public interface StudySessionSummary {
    UUID getSessionId();

    Instant getCompletedAt();

    String getStatus();

    int getTargetWordCount();

    long getActualWordCount();

    long getCompletedWordCount();

    int getCurrentQueueIndex();

    Instant getCreatedAt();

    Instant getUpdatedAt();

    Instant getPausedAt();
}
