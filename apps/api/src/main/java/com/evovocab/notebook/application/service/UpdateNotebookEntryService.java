package com.evovocab.notebook.application.service;

import com.evovocab.notebook.infrastructure.adapter.in.web.dto.UpdateNotebookEntryResponse;
import com.evovocab.notebook.infrastructure.adapter.out.persistence.NotebookEntryEntity;
import com.evovocab.notebook.infrastructure.adapter.out.persistence.NotebookVocabBankRepository;
import com.evovocab.shared.exceptions.AppException;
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
public class UpdateNotebookEntryService {

    private final UserFacadePort userFacade;
    private final NotebookVocabBankRepository notebookVocabBankRepository;

    @Transactional
    public UpdateNotebookEntryResponse updateStatus(String accountEmail, UUID notebookEntryId) {
        UUID accountId = userFacade.findAccountIdByEmail(accountEmail).orElseThrow(UserIdentityNotFoundException::new);
        NotebookEntryEntity entry = notebookVocabBankRepository
            .findByIdAndAccountIdAndDeletedAtIsNull(notebookEntryId, accountId)
            .orElseThrow(() ->
                new AppException(
                    HttpStatus.NOT_FOUND,
                    "Notebook entry not found",
                    "Không tìm thấy mục từ trong sổ tay."
                )
            );

        String newStatus;
        if ("REVIEWING".equals(entry.getStatus())) {
            newStatus = "PAUSED";
        } else if ("PAUSED".equals(entry.getStatus())) {
            newStatus = "REVIEWING";
        } else {
            throw new AppException(
                HttpStatus.CONFLICT,
                "Invalid notebook entry status",
                "Chỉ có thể chuyển trạng thái giữa REVIEWING và PAUSED."
            );
        }

        entry.setStatus(newStatus);
        entry.setUpdatedAt(Instant.now());
        notebookVocabBankRepository.save(entry);
        return new UpdateNotebookEntryResponse(entry.getId(), newStatus);
    }
}
