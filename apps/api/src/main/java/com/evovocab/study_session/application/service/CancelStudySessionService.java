package com.evovocab.study_session.application.service;

import com.evovocab.notebook.infrastructure.adapter.out.persistence.NotebookVocabBankRepository;
import com.evovocab.shared.exceptions.AppException;
import com.evovocab.study_session.application.port.in.CancelStudySessionUseCase;
import com.evovocab.study_session.infrastructure.adapter.out.persistence.StudySessionEntity;
import com.evovocab.study_session.infrastructure.adapter.out.persistence.StudySessionRepository;
import com.evovocab.user.application.port.out.UserFacadePort;
import com.evovocab.user.domain.exception.UserIdentityNotFoundException;
import java.time.Instant;
import java.util.List;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class CancelStudySessionService implements CancelStudySessionUseCase {

    private static final String SESSION_IN_PROGRESS = "IN_PROGRESS";
    private static final String CHAIN_INCOMPLETE = "INCOMPLETE";
    private static final String CHAIN_NOT_REVIEWED = "NOT_REVIEWED";

    private final UserFacadePort userFacade;
    private final StudySessionRepository studySessionRepository;
    private final NotebookVocabBankRepository notebookVocabBankRepository;

    @Override
    @Transactional
    public void cancelStudySession(String accountEmail, UUID sessionId) {
        UUID accountId = userFacade.findAccountIdByEmail(accountEmail).orElseThrow(UserIdentityNotFoundException::new);
        StudySessionEntity session = studySessionRepository
            .findActiveByIdAndAccountIdForUpdate(sessionId, accountId)
            .orElseThrow(() -> new AppException(HttpStatus.NOT_FOUND, "Not Found", "Không tìm thấy phiên ôn tập."));

        if (!SESSION_IN_PROGRESS.equals(session.getStatus())) {
            throw new AppException(HttpStatus.CONFLICT, "Conflict", "Không thể hủy phiên ôn tập này.");
        }

        Instant now = Instant.now();
        session.setDeletedAt(now);
        studySessionRepository.save(session);
        notebookVocabBankRepository.markSessionEntriesReady(
            sessionId,
            List.of(CHAIN_INCOMPLETE, CHAIN_NOT_REVIEWED),
            now
        );
    }
}
