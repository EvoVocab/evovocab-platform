package com.evovocab.study_session.application.service;

import com.evovocab.study_session.application.port.in.GetStudySessionsUseCase;
import com.evovocab.study_session.infrastructure.adapter.in.web.dto.responses.StudySessionPageResponse;
import com.evovocab.study_session.infrastructure.adapter.in.web.dto.responses.StudySessionResponse;
import com.evovocab.study_session.infrastructure.adapter.out.persistence.QuestionAttemptEntity;
import com.evovocab.study_session.infrastructure.adapter.out.persistence.QuestionAttemptRepository;
import com.evovocab.study_session.infrastructure.adapter.out.persistence.StudySessionRepository;
import com.evovocab.study_session.infrastructure.adapter.out.persistence.StudySessionSummary;
import com.evovocab.user.application.port.out.UserFacadePort;
import com.evovocab.user.domain.exception.UserIdentityNotFoundException;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneOffset;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;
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
    private final QuestionAttemptRepository questionAttemptRepository;
    private final SessionAnswerAttemptResponseMapper attemptResponseMapper;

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
        List<StudySessionSummary> sessions = sessionPage.getContent();
        List<UUID> sessionIds = sessions.stream().map(StudySessionSummary::getSessionId).toList();
        Map<UUID, List<QuestionAttemptEntity>> attemptsBySession = sessionIds.isEmpty()
            ? Map.of()
            : questionAttemptRepository
                  .findAttemptsBySessionIds(sessionIds)
                  .stream()
                  .collect(Collectors.groupingBy((attempt) -> attempt.getSessionWord().getStudySession().getId()));
        List<StudySessionResponse> items = sessions
            .stream()
            .map((session) -> toResponse(session, attemptsBySession.getOrDefault(session.getSessionId(), List.of())))
            .toList();
        return new StudySessionPageResponse(
            items,
            sessionPage.getNumber(),
            sessionPage.hasNext(),
            sessionPage.getTotalElements()
        );
    }

    private StudySessionResponse toResponse(StudySessionSummary session, List<QuestionAttemptEntity> attempts) {
        return new StudySessionResponse(
            session.getSessionId(),
            session.getCompletedAt(),
            session.getStatus(),
            session.getTargetWordCount(),
            session.getActualWordCount(),
            session.getCompletedWordCount(),
            session.getCurrentQueueIndex(),
            attempts.stream().map(attemptResponseMapper::toResponse).toList(),
            session.getCreatedAt(),
            session.getUpdatedAt(),
            session.getPausedAt()
        );
    }
}
