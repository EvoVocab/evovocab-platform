package com.evovocab.notebook.application.service;

import com.evovocab.notebook.infrastructure.adapter.in.web.dto.NotebookEntryPageResponse;
import com.evovocab.notebook.infrastructure.adapter.in.web.dto.NotebookEntryResponse;
import com.evovocab.notebook.infrastructure.adapter.in.web.dto.ReadyNotebookEntryPageResponse;
import com.evovocab.notebook.infrastructure.adapter.in.web.dto.ReadyNotebookEntryResponse;
import com.evovocab.notebook.infrastructure.adapter.out.persistence.NotebookEntryEntity;
import com.evovocab.notebook.infrastructure.adapter.out.persistence.NotebookVocabBankRepository;
import com.evovocab.user.application.port.out.UserFacadePort;
import com.evovocab.user.domain.exception.UserIdentityNotFoundException;
import com.evovocab.vocab.application.port.out.VocabularyDetails;
import com.evovocab.vocab.application.port.out.VocabularyFacadePort;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.function.Function;
import java.util.stream.Collectors;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class GetNotebookEntriesService {

    private static final int MAX_PAGE_SIZE = 100;

    private final UserFacadePort userFacade;
    private final VocabularyFacadePort vocabularyFacade;
    private final NotebookVocabBankRepository notebookVocabBankRepository;

    @Transactional(readOnly = true)
    public NotebookEntryPageResponse getEntries(
        String accountEmail,
        int page,
        int size,
        String keyword,
        List<Integer> currentLevel,
        List<String> status,
        List<String> cefrLevel
    ) {
        UUID accountId = userFacade.findAccountIdByEmail(accountEmail).orElseThrow(UserIdentityNotFoundException::new);
        int safePage = Math.max(0, page);
        int safeSize = Math.max(1, Math.min(size, MAX_PAGE_SIZE));
        Page<NotebookEntryEntity> entryPage = notebookVocabBankRepository.findNotebookEntries(
            accountId,
            keyword,
            currentLevel,
            status,
            cefrLevel,
            PageRequest.of(safePage, safeSize)
        );

        List<NotebookEntryEntity> entries = entryPage.getContent();
        List<Integer> vocabularyIds = entries
            .stream()
            .map((entry) -> entry.getVocabulary().getId())
            .distinct()
            .toList();
        Map<Integer, VocabularyDetails> vocabularyDetailsById = vocabularyIds.isEmpty()
            ? Map.of()
            : vocabularyFacade
                  .findDetailsByIds(vocabularyIds)
                  .stream()
                  .collect(Collectors.toMap(VocabularyDetails::id, Function.identity()));
        List<NotebookEntryResponse> items = entries
            .stream()
            .map((entry) -> toResponse(entry, vocabularyDetailsById.get(entry.getVocabulary().getId())))
            .toList();
        return new NotebookEntryPageResponse(
            items,
            entryPage.getNumber(),
            entryPage.hasNext(),
            entryPage.getTotalElements()
        );
    }

    @Transactional(readOnly = true)
    public ReadyNotebookEntryPageResponse getReadyEntries(String accountEmail, int page, int size, String keyword) {
        UUID accountId = userFacade.findAccountIdByEmail(accountEmail).orElseThrow(UserIdentityNotFoundException::new);
        int safePage = Math.max(0, page);
        int safeSize = Math.max(1, Math.min(size, MAX_PAGE_SIZE));
        String normalizedKeyword = keyword == null || keyword.isBlank() ? null : keyword.trim();
        Page<NotebookEntryEntity> entryPage = notebookVocabBankRepository.findReadyEntriesByAccountIdAndKeyword(
            accountId,
            normalizedKeyword,
            PageRequest.of(safePage, safeSize)
        );
        List<ReadyNotebookEntryResponse> items = entryPage
            .getContent()
            .stream()
            .map((entry) ->
                new ReadyNotebookEntryResponse(
                    entry.getId(),
                    entry.getVocabulary().getWord(),
                    entry.getVocabulary().getMeaningVi(),
                    entry.getCurrentLevel(),
                    entry.getStatus(),
                    entry.getProficiencyScore(),
                    entry.getCreatedAt(),
                    entry.isReady()
                )
            )
            .toList();
        return new ReadyNotebookEntryPageResponse(
            items,
            entryPage.getNumber(),
            entryPage.hasNext(),
            entryPage.getTotalElements()
        );
    }

    private NotebookEntryResponse toResponse(NotebookEntryEntity entry, VocabularyDetails vocabulary) {
        return new NotebookEntryResponse(
            entry.getId(),
            vocabulary.id(),
            vocabulary.word(),
            vocabulary.partOfSpeech(),
            vocabulary.ipaUk(),
            vocabulary.ipaUs(),
            vocabulary.cefrLevel(),
            null,
            vocabulary.meaningVi(),
            vocabulary.definitionEn(),
            vocabulary.exampleEn(),
            vocabulary.exampleVi(),
            null,
            entry.getStatus(),
            entry.getProficiencyScore(),
            entry.getCurrentLevel() * 40,
            entry.getCurrentLevel(),
            entry.getHighestLevelReached(),
            currentLevelCounter(entry),
            entry.getDueAt()
        );
    }

    private Map<String, Object> currentLevelCounter(NotebookEntryEntity entry) {
        return entry
            .getLevelCounter()
            .stream()
            .filter(
                (counter) ->
                    counter.get("fromLevel") instanceof Number level && level.intValue() == entry.getCurrentLevel()
            )
            .findFirst()
            .orElse(null);
    }
}
