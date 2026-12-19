package com.evovocab.study_session.application.service;

import com.evovocab.shared.exceptions.AppException;
import com.evovocab.study_session.application.port.in.ResumeStudySessionUseCase;
import com.evovocab.study_session.infrastructure.adapter.out.persistence.QuestionAttemptEntity;
import com.evovocab.study_session.infrastructure.adapter.out.persistence.QuestionAttemptRepository;
import com.evovocab.study_session.infrastructure.adapter.out.persistence.StudySessionEntity;
import com.evovocab.study_session.infrastructure.adapter.out.persistence.StudySessionRepository;
import com.evovocab.user.application.port.out.UserFacadePort;
import com.evovocab.user.domain.exception.UserIdentityNotFoundException;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Slf4j
@RequiredArgsConstructor
public class ResumeStudySessionService implements ResumeStudySessionUseCase {

    private static final String SESSION_IN_PROGRESS = "IN_PROGRESS";

    private final UserFacadePort userFacade;
    private final StudySessionRepository studySessionRepository;
    private final QuestionAttemptRepository questionAttemptRepository;

    @Override
    @Transactional(readOnly = true)
    public void resumeStudySession(String accountEmail, UUID sessionId) {
        UUID accountId = userFacade.findAccountIdByEmail(accountEmail).orElseThrow(UserIdentityNotFoundException::new);
        StudySessionEntity session = studySessionRepository
            .findActiveByIdAndAccountId(sessionId, accountId)
            .orElseThrow(() -> new AppException(HttpStatus.NOT_FOUND, "Not Found", "Không tìm thấy phiên ôn tập."));

        if (!SESSION_IN_PROGRESS.equals(session.getStatus())) {
            throw new AppException(HttpStatus.CONFLICT, "Conflict", "Không thể tiếp tục phiên ôn tập này.");
        }

        UUID continueIndex = session.getContinueIndex();
        if (continueIndex == null) {
            throw inconsistentSession(sessionId, null);
        }

        QuestionAttemptEntity attempt = questionAttemptRepository
            .findByIdAndSessionId(continueIndex, sessionId)
            .orElse(null);
        if (attempt == null || attempt.getAnsweredAt() != null) {
            throw inconsistentSession(sessionId, continueIndex);
        }
    }

    private AppException inconsistentSession(UUID sessionId, UUID continueIndex) {
        log.error(
            "Current unanswered attempt was not found for sessionId={} continueIndex={}",
            sessionId,
            continueIndex
        );
        return new AppException(
            HttpStatus.INTERNAL_SERVER_ERROR,
            "Internal Server Error",
            "Đã xảy ra lỗi. Vui lòng thử lại sau."
        );
    }
}
