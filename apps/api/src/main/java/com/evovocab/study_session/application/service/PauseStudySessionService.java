package com.evovocab.study_session.application.service;

import com.evovocab.shared.exceptions.AppException;
import com.evovocab.study_session.application.port.in.PauseStudySessionUseCase;
import com.evovocab.study_session.infrastructure.adapter.out.persistence.StudySessionEntity;
import com.evovocab.study_session.infrastructure.adapter.out.persistence.StudySessionRepository;
import com.evovocab.user.application.port.out.UserFacadePort;
import com.evovocab.user.domain.exception.UserIdentityNotFoundException;
import java.time.Instant;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class PauseStudySessionService implements PauseStudySessionUseCase {

    private static final String SESSION_IN_PROGRESS = "IN_PROGRESS";

    private final UserFacadePort userFacade;
    private final StudySessionRepository studySessionRepository;

    @Override
    @Transactional
    public void pauseStudySession(String accountEmail, UUID sessionId) {
        UUID accountId = userFacade.findAccountIdByEmail(accountEmail).orElseThrow(UserIdentityNotFoundException::new);
        StudySessionEntity session = studySessionRepository
            .findActiveByIdAndAccountIdForUpdate(sessionId, accountId)
            .orElseThrow(() -> new AppException(HttpStatus.NOT_FOUND, "Not Found", "Không tìm thấy phiên ôn tập."));

        if (!SESSION_IN_PROGRESS.equals(session.getStatus())) {
            throw new AppException(HttpStatus.CONFLICT, "Conflict", "Không thể tạm dừng phiên ôn tập này.");
        }

        Instant now = Instant.now();
        session.setPausedAt(now);
        session.setUpdatedAt(now);
        studySessionRepository.save(session);
    }
}
