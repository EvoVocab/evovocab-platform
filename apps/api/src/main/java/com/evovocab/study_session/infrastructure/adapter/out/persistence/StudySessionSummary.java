package com.evovocab.study_session.infrastructure.adapter.out.persistence;

import java.time.Instant;
import java.util.UUID;

public interface StudySessionSummary {
    UUID getId();

    long getCompletedCount();

    int getActualSize();

    String getStatus();

    Instant getCompletedAt();

    Instant getPausedAt();

    Instant getCreatedAt();
}
