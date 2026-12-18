package com.evovocab.notebook.application.service;

import com.evovocab.notebook.infrastructure.adapter.in.web.dto.NotebookVocabBankPageResponse;
import com.evovocab.notebook.infrastructure.adapter.in.web.dto.NotebookVocabBankResponse;
import com.evovocab.notebook.infrastructure.adapter.out.persistence.NotebookVocabBankRepository;
import com.evovocab.user.application.port.out.UserFacadePort;
import com.evovocab.user.domain.exception.UserIdentityNotFoundException;
import com.evovocab.vocab.application.port.out.VocabularyBankPage;
import com.evovocab.vocab.application.port.out.VocabularyFacadePort;
import java.util.List;
import java.util.Set;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class NotebookVocabBankService {

    private final UserFacadePort userFacade;
    private final VocabularyFacadePort vocabularyFacade;
    private final NotebookVocabBankRepository notebookVocabBankRepository;

    @Transactional(readOnly = true)
    public NotebookVocabBankPageResponse loadVocabBank(
        String accountEmail,
        int page,
        int size,
        String keyword,
        List<String> cefrLevels
    ) {
        UUID accountId = accountEmail == null || accountEmail.isBlank() ? null : requireAccountId(accountEmail);
        VocabularyBankPage vocabularyPage = vocabularyFacade.findBankPage(keyword, cefrLevels, page, size);
        List<Integer> vocabularyIds = vocabularyPage
            .items()
            .stream()
            .map((item) -> item.id())
            .toList();
        Set<Integer> savedVocabularyIds =
            accountId == null || vocabularyIds.isEmpty()
                ? Set.of()
                : notebookVocabBankRepository.findSavedVocabularyIds(accountId, vocabularyIds);

        List<NotebookVocabBankResponse> items = vocabularyPage
            .items()
            .stream()
            .map((vocabulary) ->
                new NotebookVocabBankResponse(
                    vocabulary.id(),
                    vocabulary.word(),
                    vocabulary.partOfSpeech(),
                    vocabulary.ipaUk(),
                    vocabulary.ipaUs(),
                    vocabulary.meaningVi(),
                    vocabulary.cefrLevel(),
                    null,
                    savedVocabularyIds.contains(vocabulary.id())
                )
            )
            .toList();

        return new NotebookVocabBankPageResponse(
            items,
            vocabularyPage.page(),
            vocabularyPage.hasNext(),
            vocabularyPage.total()
        );
    }

    private UUID requireAccountId(String accountEmail) {
        if (accountEmail == null || accountEmail.isBlank()) {
            throw new UserIdentityNotFoundException();
        }
        return userFacade.findAccountIdByEmail(accountEmail).orElseThrow(UserIdentityNotFoundException::new);
    }
}
