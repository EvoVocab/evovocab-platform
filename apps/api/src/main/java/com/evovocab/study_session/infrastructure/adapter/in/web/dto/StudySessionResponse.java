package com.evovocab.study_session.infrastructure.adapter.in.web.dto;

import java.time.Instant;
import java.util.UUID;

public record StudySessionResponse(
    UUID id,
    long completedCount,
    int actualSize,
    String status,
    Instant completedAt,
    Instant pausedAt,
    Instant createdAt
) {}
