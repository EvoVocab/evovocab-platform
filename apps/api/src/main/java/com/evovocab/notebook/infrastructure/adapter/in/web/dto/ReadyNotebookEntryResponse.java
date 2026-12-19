package com.evovocab.notebook.infrastructure.adapter.in.web.dto;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

public record ReadyNotebookEntryResponse(
    UUID id,
    String word,
    String meaningVi,
    int currentLevel,
    String status,
    BigDecimal proficiencyScore,
    Instant createdAt,
    boolean isReady
) {}
