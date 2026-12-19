package com.evovocab.study_session.application.service;

import com.evovocab.study_session.application.port.in.GetStudySessionsUseCase;
import com.evovocab.study_session.infrastructure.adapter.in.web.dto.StudySessionPageResponse;
import com.evovocab.study_session.infrastructure.adapter.in.web.dto.StudySessionResponse;
import com.evovocab.study_session.infrastructure.adapter.out.persistence.StudySessionRepository;
import com.evovocab.study_session.infrastructure.adapter.out.persistence.StudySessionSummary;
import com.evovocab.user.application.port.out.UserFacadePort;
import com.evovocab.user.domain.exception.UserIdentityNotFoundException;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneOffset;
import java.util.List;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class GetStudySessionsService implements GetStudySessionsUseCase {

    private static final int MAX_PAGE_SIZE = 100;

    private final UserFacadePort userFacade;
    private final StudySessionRepository studySessionRepository;

    @Override
    @Transactional(readOnly = true)
    public StudySessionPageResponse getStudySessions(
        String accountEmail,
        int page,
        int size,
        List<String> statuses,
        LocalDate fromDate,
        LocalDate toDate
    ) {
        UUID accountId = userFacade.findAccountIdByEmail(accountEmail).orElseThrow(UserIdentityNotFoundException::new);
        int safePage = Math.max(0, page);
        int safeSize = Math.max(1, Math.min(size, MAX_PAGE_SIZE));

        Instant createdFrom = fromDate == null ? null : fromDate.atStartOfDay(ZoneOffset.UTC).toInstant();
        Instant createdBefore = toDate == null ? null : toDate.plusDays(1).atStartOfDay(ZoneOffset.UTC).toInstant();
        Page<StudySessionSummary> sessionPage = studySessionRepository.findActiveSessions(
            accountId,
            statuses,
            createdFrom,
            createdBefore,
            PageRequest.of(safePage, safeSize, Sort.by(Sort.Direction.DESC, "createdAt").and(Sort.by("id")))
        );
        List<StudySessionResponse> items = sessionPage.getContent().stream().map(this::toResponse).toList();
        return new StudySessionPageResponse(
            items,
            sessionPage.getNumber(),
            sessionPage.hasNext(),
            sessionPage.getTotalElements()
        );
    }

    private StudySessionResponse toResponse(StudySessionSummary session) {
        return new StudySessionResponse(
            session.getId(),
            session.getCompletedCount(),
            session.getActualSize(),
            session.getStatus(),
            session.getCompletedAt(),
            session.getPausedAt(),
            session.getCreatedAt()
        );
    }
}
