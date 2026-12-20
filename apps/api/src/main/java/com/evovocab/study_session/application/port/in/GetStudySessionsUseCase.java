package com.evovocab.study_session.application.port.in;

import com.evovocab.study_session.infrastructure.adapter.in.web.dto.responses.StudySessionPageResponse;
import java.time.LocalDate;
import java.util.List;

public interface GetStudySessionsUseCase {
    StudySessionPageResponse getStudySessions(
        String accountEmail,
        int page,
        int size,
        List<String> statuses,
        LocalDate fromDate,
        LocalDate toDate
    );
}
