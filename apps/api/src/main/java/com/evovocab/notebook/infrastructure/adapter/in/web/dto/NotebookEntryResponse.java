package com.evovocab.notebook.infrastructure.adapter.in.web.dto;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.Map;
import java.util.UUID;

public record NotebookEntryResponse(
    UUID id,
    int vocabId,
    String word,
    String partOfSpeech,
    String ipaUk,
    String ipaUs,
    String cefrLevel,
    String topic,
    String meaningVi,
    String definitionEn,
    String exampleEn,
    String exampleVi,
    String thumbnailUrl,
    String status,
    BigDecimal proficiencyScore,
    int nextLevelRequiredScore,
    int currentLevel,
    int highestLevelReached,
    Map<String, Object> levelCounter,
    Instant dueAt
) {}
