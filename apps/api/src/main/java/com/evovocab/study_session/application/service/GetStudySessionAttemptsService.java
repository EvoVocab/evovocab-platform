package com.evovocab.study_session.application.service;

import com.evovocab.shared.exceptions.AppException;
import com.evovocab.study_session.application.port.in.GetStudySessionAttemptsUseCase;
import com.evovocab.study_session.infrastructure.adapter.in.web.dto.responses.StudySessionResponse;
import com.evovocab.study_session.infrastructure.adapter.out.persistence.QuestionAttemptEntity;
import com.evovocab.study_session.infrastructure.adapter.out.persistence.QuestionAttemptRepository;
import com.evovocab.study_session.infrastructure.adapter.out.persistence.SessionWordRepository;
import com.evovocab.study_session.infrastructure.adapter.out.persistence.StudySessionEntity;
import com.evovocab.study_session.infrastructure.adapter.out.persistence.StudySessionRepository;
import com.evovocab.user.application.port.out.UserFacadePort;
import com.evovocab.user.domain.exception.UserIdentityNotFoundException;
import java.util.List;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class GetStudySessionAttemptsService implements GetStudySessionAttemptsUseCase {

    private final UserFacadePort userFacade;
    private final StudySessionRepository studySessionRepository;
    private final QuestionAttemptRepository questionAttemptRepository;
    private final SessionWordRepository sessionWordRepository;
    private final SessionAnswerAttemptResponseMapper attemptResponseMapper;

    @Override
    @Transactional(readOnly = true)
    public StudySessionResponse getStudySessionAttempts(String accountEmail, UUID sessionId) {
        UUID accountId = userFacade.findAccountIdByEmail(accountEmail).orElseThrow(UserIdentityNotFoundException::new);
        StudySessionEntity session = studySessionRepository
            .findActiveByIdAndAccountId(sessionId, accountId)
            .orElseThrow(() -> new AppException(HttpStatus.NOT_FOUND, "Not Found", "Không tìm thấy phiên ôn tập."));
        List<QuestionAttemptEntity> attempts = questionAttemptRepository.findAttemptsBySessionIds(List.of(sessionId));
        long completedWordCount = sessionWordRepository.countCompletedBySessionId(sessionId);
        int currentQueueIndex = attempts
            .stream()
            .filter((attempt) -> attempt.getId().equals(session.getContinueIndex()))
            .mapToInt(QuestionAttemptEntity::getQueueOrder)
            .findFirst()
            .orElse(session.getActualSize());

        return new StudySessionResponse(
            session.getId(),
            session.getCompletedAt(),
            session.getStatus(),
            session.getTargetSize(),
            attempts.size(),
            completedWordCount,
            currentQueueIndex,
            attempts.stream().map(attemptResponseMapper::toResponse).toList(),
            session.getCreatedAt(),
            session.getUpdatedAt(),
            session.getPausedAt()
        );
    }
}
