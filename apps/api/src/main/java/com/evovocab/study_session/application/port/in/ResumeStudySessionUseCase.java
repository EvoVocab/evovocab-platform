package com.evovocab.study_session.application.port.in;

import java.util.UUID;

public interface ResumeStudySessionUseCase {
    void resumeStudySession(String accountEmail, UUID sessionId);
}
