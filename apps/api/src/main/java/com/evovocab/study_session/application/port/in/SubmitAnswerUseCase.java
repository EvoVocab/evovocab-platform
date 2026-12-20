package com.evovocab.study_session.application.port.in;

import com.evovocab.study_session.infrastructure.adapter.in.web.dto.responses.SessionAnswerAttemptResponse;
import java.util.UUID;

public interface SubmitAnswerUseCase {
    SessionAnswerAttemptResponse submitAnswer(String accountEmail, UUID sessionId, UUID attemptId, String userAnswer);
}
