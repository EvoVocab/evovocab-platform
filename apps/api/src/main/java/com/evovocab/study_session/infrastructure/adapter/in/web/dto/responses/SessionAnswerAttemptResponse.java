package com.evovocab.study_session.infrastructure.adapter.in.web.dto.responses;

import com.fasterxml.jackson.annotation.JsonInclude;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.UUID;

public record SessionAnswerAttemptResponse(
    UUID id,
    UUID sessionWordId,
    String word,
    int attemptNumber,
    String questionType,
    String prompt,
    boolean isAudioPrompt,
    @JsonInclude(JsonInclude.Include.NON_NULL) List<String> distractors,
    @JsonInclude(JsonInclude.Include.NON_NULL) String hintPattern,
    String userAnswer,
    String correctAnswer,
    Boolean isCorrect,
    @JsonInclude(JsonInclude.Include.NON_NULL) BigDecimal accuracyRate,
    Instant answeredAt,
    BigDecimal scoreBefore,
    BigDecimal scoreAfter
) {}
