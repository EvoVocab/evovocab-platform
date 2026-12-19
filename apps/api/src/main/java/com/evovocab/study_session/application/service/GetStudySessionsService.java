package com.evovocab.study_session.application.service;

import com.evovocab.study_session.application.port.in.GetStudySessionsUseCase;
import com.evovocab.study_session.infrastructure.adapter.in.web.dto.SessionAnswerAttemptResponse;
import com.evovocab.study_session.infrastructure.adapter.in.web.dto.StudySessionPageResponse;
import com.evovocab.study_session.infrastructure.adapter.in.web.dto.StudySessionResponse;
import com.evovocab.study_session.infrastructure.adapter.out.persistence.QuestionAttemptEntity;
import com.evovocab.study_session.infrastructure.adapter.out.persistence.QuestionAttemptRepository;
import com.evovocab.study_session.infrastructure.adapter.out.persistence.StudySessionRepository;
import com.evovocab.study_session.infrastructure.adapter.out.persistence.StudySessionSummary;
import com.evovocab.user.application.port.out.UserFacadePort;
import com.evovocab.user.domain.exception.UserIdentityNotFoundException;
import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneOffset;
import java.util.List;
import java.util.Map;
import java.util.Objects;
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
            attempts.stream().map(this::toAttemptResponse).toList(),
            session.getCreatedAt(),
            session.getUpdatedAt(),
            session.getPausedAt()
        );
    }

    private SessionAnswerAttemptResponse toAttemptResponse(QuestionAttemptEntity attempt) {
        String questionType = attempt.getQuestionFormat().getFormat();
        if ("CLOZE_TO_WORD".equals(questionType)) {
            questionType = "FILL_BLANK_TO_WORD";
        }
        String userAnswer = attempt.getUserAnswer();
        BigDecimal scoreBefore = Objects.requireNonNullElse(
            attempt.getPBefore(),
            attempt.getNotebookEntry().getProficiencyScore()
        );
        BigDecimal scoreAfter = Objects.requireNonNullElse(attempt.getPAfter(), scoreBefore);
        Boolean isCorrect =
            userAnswer == null ? null : Objects.equals(userAnswer.trim(), attempt.getCorrectAnswer().trim());
        return new SessionAnswerAttemptResponse(
            attempt.getId(),
            attempt.getSessionWord().getId(),
            attempt.getNotebookEntry().getVocabulary().getWord(),
            attempt.getAttemptNumber(),
            questionType,
            attempt.getPromptContent(),
            questionType.startsWith("AUDIO_"),
            attempt.getDistractor(),
            attempt.getHintMask(),
            userAnswer,
            attempt.getCorrectAnswer(),
            isCorrect,
            attempt.getAccuracyRate(),
            attempt.getAnsweredAt(),
            scoreBefore,
            scoreAfter
        );
    }
}
