package com.evovocab.study_session.application.port.in;

import java.util.UUID;

public interface PauseStudySessionUseCase {
    void pauseStudySession(String accountEmail, UUID sessionId);
}
