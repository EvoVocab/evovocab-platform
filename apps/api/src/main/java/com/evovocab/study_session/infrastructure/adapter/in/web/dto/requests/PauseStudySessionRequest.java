package com.evovocab.study_session.infrastructure.adapter.in.web.dto.requests;

import jakarta.validation.constraints.NotNull;
import java.util.UUID;

public record PauseStudySessionRequest(@NotNull UUID sessionId) {}
