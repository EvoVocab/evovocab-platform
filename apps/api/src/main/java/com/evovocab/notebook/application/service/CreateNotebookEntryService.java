package com.evovocab.notebook.application.service;

import com.evovocab.notebook.infrastructure.adapter.in.web.dto.NotebookEntryResponse;
import com.evovocab.notebook.infrastructure.adapter.out.persistence.NotebookEntryEntity;
import com.evovocab.notebook.infrastructure.adapter.out.persistence.NotebookVocabBankRepository;
import com.evovocab.notebook.infrastructure.adapter.out.persistence.PersonalizedExampleEntity;
import com.evovocab.notebook.infrastructure.adapter.out.persistence.PersonalizedExampleRepository;
import com.evovocab.shared.constants.StudySessionRules;
import com.evovocab.shared.dto.requests.PersonalizedExampleRequest;
import com.evovocab.shared.dto.responses.N8nResponse;
import com.evovocab.shared.dto.responses.PersonalizedExampleResponse;
import com.evovocab.shared.exceptions.AppException;
import com.evovocab.shared.services.N8nWorkflowClient;
import com.evovocab.test.vocab.VocabularyEntity;
import com.evovocab.user.application.port.out.UserFacadePort;
import com.evovocab.user.domain.exception.UserIdentityNotFoundException;
import com.evovocab.user.domain.model.UserProfile;
import com.evovocab.user.infrastructure.adapter.out.persistence.UserAccountEntity;
import com.evovocab.vocab.application.port.out.VocabularyDetails;
import com.evovocab.vocab.application.port.out.VocabularyFacadePort;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.client.RestClientException;

@Service
@RequiredArgsConstructor
public class CreateNotebookEntryService {

    private final UserFacadePort userFacade;
    private final VocabularyFacadePort vocabularyFacade;
    private final NotebookVocabBankRepository notebookVocabBankRepository;
    private final PersonalizedExampleRepository personalizedExampleRepository;
    private final N8nWorkflowClient n8nWorkflowClient;

    @Transactional
    public NotebookEntryResponse create(String accountEmail, Integer vocabularyId) {
        UUID accountId = userFacade.findAccountIdByEmail(accountEmail).orElseThrow(UserIdentityNotFoundException::new);
        if (notebookVocabBankRepository.existsActiveEntry(accountId, vocabularyId)) {
            throw new AppException(
                HttpStatus.CONFLICT,
                "Notebook entry already exists",
                "Từ vựng này đã có trong sổ tay của bạn."
            );
        }

        VocabularyDetails vocabulary = vocabularyFacade
            .findDetailsById(vocabularyId)
            .orElseThrow(() ->
                new AppException(HttpStatus.NOT_FOUND, "Vocabulary not found", "Không tìm thấy từ vựng trong kho.")
            );

        Instant now = Instant.now();
        NotebookEntryEntity entry = new NotebookEntryEntity();
        entry.setId(UUID.randomUUID());
        UserAccountEntity account = new UserAccountEntity();
        account.setId(accountId);
        entry.setAccount(account);

        VocabularyEntity vocabularyEntity = new VocabularyEntity();
        vocabularyEntity.setId(vocabulary.id());
        entry.setVocabulary(vocabularyEntity);
        entry.setStatus("NEW");
        entry.setReady(true);
        entry.setProficiencyScore(BigDecimal.ZERO);
        entry.setCurrentLevel(1);
        entry.setHighestLevelReached(1);
        int fromLevel = 1;
        List<Map<String, Object>> levelCounter = List.of(
            Map.of(
                "fromLevel",
                fromLevel,
                "attemptCount",
                0,
                "maxAttempts",
                StudySessionRules.MAX_ATTEMPTS_BY_LEVEL.get(fromLevel)
            )
        );
        entry.setLevelCounter(levelCounter);
        entry.setDueAt(now);
        entry.setCreatedAt(now);
        entry.setUpdatedAt(now);
        NotebookEntryEntity savedEntry = notebookVocabBankRepository.save(entry);

        createPersonalizedExample(accountEmail, savedEntry, vocabulary.word());

        return new NotebookEntryResponse(
            savedEntry.getId(),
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
            savedEntry.getStatus(),
            savedEntry.getProficiencyScore(),
            savedEntry.getCurrentLevel() * 40,
            savedEntry.getCurrentLevel(),
            savedEntry.getHighestLevelReached(),
            levelCounter.getFirst(),
            savedEntry.getDueAt()
        );
    }

    private void createPersonalizedExample(String accountEmail, NotebookEntryEntity entry, String word) {
        UserProfile profile = userFacade
            .findProfileByEmail(accountEmail)
            .orElseThrow(UserIdentityNotFoundException::new);
        PersonalizedExampleRequest request = new PersonalizedExampleRequest(
            word,
            profile.getCurrentLevel(),
            profile.getLearningGoal(),
            profile.getOccupation(),
            profile.getPreferredTone(),
            profile.getInterests() == null ? List.of() : profile.getInterests()
        );

        try {
            N8nResponse<PersonalizedExampleResponse> response = n8nWorkflowClient.generatePersonalizedExample(request);
            if (
                response == null ||
                !response.isCompleted() ||
                response.getData() == null ||
                response.getData().example() == null
            ) {
                throw generationFailed();
            }

            Instant now = Instant.now();
            PersonalizedExampleEntity entity = new PersonalizedExampleEntity();
            entity.setId(UUID.randomUUID());
            entity.setNotebookEntry(entry);
            entity.setExample(response.getData().example());
            entity.setStatus("ACTIVE");
            entity.setCreatedAt(now);
            entity.setUpdatedAt(now);
            personalizedExampleRepository.save(entity);
        } catch (RestClientException exception) {
            throw generationFailed();
        }
    }

    private AppException generationFailed() {
        return new AppException(
            HttpStatus.BAD_GATEWAY,
            "Example generation failed",
            "Không thể tạo câu ví dụ lúc này. Vui lòng thử lại sau."
        );
    }
}
