package com.evovocab.study_session.application.port.in;

import com.evovocab.study_session.infrastructure.adapter.in.web.dto.responses.StudySessionResponse;
import java.util.List;
import java.util.UUID;

public interface InitQuestionAttemptsUseCase {
    StudySessionResponse init(String accountEmail, List<UUID> selectedIds);
}
