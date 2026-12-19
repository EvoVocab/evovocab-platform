package com.evovocab.study_session.application.port.in;

import com.evovocab.study_session.infrastructure.adapter.in.web.dto.responses.SubmitAnswerResponse;
import java.util.UUID;

public interface SubmitAnswerUseCase {
    SubmitAnswerResponse submitAnswer(String accountEmail, UUID sessionId, UUID attemptId, String userAnswer);
}
