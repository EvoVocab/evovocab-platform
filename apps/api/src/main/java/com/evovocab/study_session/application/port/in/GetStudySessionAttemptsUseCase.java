package com.evovocab.study_session.application.port.in;

import com.evovocab.study_session.infrastructure.adapter.in.web.dto.responses.StudySessionResponse;
import java.util.UUID;

public interface GetStudySessionAttemptsUseCase {
    StudySessionResponse getStudySessionAttempts(String accountEmail, UUID sessionId);
}
