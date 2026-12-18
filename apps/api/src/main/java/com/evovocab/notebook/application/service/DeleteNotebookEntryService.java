package com.evovocab.notebook.application.service;

import com.evovocab.notebook.infrastructure.adapter.out.persistence.NotebookEntryEntity;
import com.evovocab.notebook.infrastructure.adapter.out.persistence.NotebookVocabBankRepository;
import com.evovocab.notebook.infrastructure.adapter.out.persistence.PersonalizedExampleRepository;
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
public class DeleteNotebookEntryService {

    private final UserFacadePort userFacade;
    private final NotebookVocabBankRepository notebookVocabBankRepository;
    private final PersonalizedExampleRepository personalizedExampleRepository;

    @Transactional
    public void delete(String accountEmail, UUID notebookEntryId) {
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

        Instant now = Instant.now();
        entry.setDeletedAt(now);
        notebookVocabBankRepository.save(entry);
        personalizedExampleRepository.markActiveExamplesDeleted(notebookEntryId, now);
    }
}
