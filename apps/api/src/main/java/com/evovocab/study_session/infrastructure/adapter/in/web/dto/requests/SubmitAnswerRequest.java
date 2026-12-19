package com.evovocab.study_session.infrastructure.adapter.in.web.dto.requests;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.util.UUID;

public record SubmitAnswerRequest(@NotNull UUID sessionId, @NotNull UUID attemptId, @NotBlank String userAnswer) {}
