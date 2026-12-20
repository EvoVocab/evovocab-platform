package com.evovocab.study_session.infrastructure.adapter.in.web.dto.requests;

import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import java.util.List;
import java.util.UUID;

public record InitStudySessionRequest(@NotEmpty List<@NotNull UUID> selectedIds) {}
