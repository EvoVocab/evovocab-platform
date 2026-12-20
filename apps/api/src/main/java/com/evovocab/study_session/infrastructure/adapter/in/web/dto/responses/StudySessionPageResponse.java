package com.evovocab.study_session.infrastructure.adapter.in.web.dto.responses;

import java.util.List;

public record StudySessionPageResponse(List<StudySessionResponse> items, int page, boolean hasNext, long total) {}
