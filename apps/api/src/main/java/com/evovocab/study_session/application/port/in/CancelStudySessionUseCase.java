package com.evovocab.study_session.application.port.in;

import java.util.UUID;

public interface CancelStudySessionUseCase {
    void cancelStudySession(String accountEmail, UUID sessionId);
}
