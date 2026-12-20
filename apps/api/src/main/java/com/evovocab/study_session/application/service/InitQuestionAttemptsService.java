package com.evovocab.study_session.application.service;

import com.evovocab.notebook.infrastructure.adapter.out.persistence.NotebookEntryEntity;
import com.evovocab.notebook.infrastructure.adapter.out.persistence.NotebookVocabBankRepository;
import com.evovocab.notebook.infrastructure.adapter.out.persistence.PersonalizedExampleEntity;
import com.evovocab.notebook.infrastructure.adapter.out.persistence.PersonalizedExampleRepository;
import com.evovocab.shared.exceptions.AppException;
import com.evovocab.study_session.application.port.in.InitQuestionAttemptsUseCase;
import com.evovocab.study_session.infrastructure.adapter.in.web.dto.responses.StudySessionResponse;
import com.evovocab.study_session.infrastructure.adapter.out.persistence.QuestionAttemptEntity;
import com.evovocab.study_session.infrastructure.adapter.out.persistence.QuestionAttemptRepository;
import com.evovocab.study_session.infrastructure.adapter.out.persistence.QuestionFormatEntity;
import com.evovocab.study_session.infrastructure.adapter.out.persistence.SessionWordEntity;
import com.evovocab.study_session.infrastructure.adapter.out.persistence.SessionWordRepository;
import com.evovocab.study_session.infrastructure.adapter.out.persistence.StudySessionEntity;
import com.evovocab.study_session.infrastructure.adapter.out.persistence.StudySessionRepository;
import com.evovocab.test.vocab.VocabularyRepository;
import com.evovocab.user.application.port.out.UserFacadePort;
import com.evovocab.user.domain.exception.UserIdentityNotFoundException;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.ArrayList;
import java.util.Collections;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import java.util.regex.Pattern;
import java.util.stream.Collectors;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class InitQuestionAttemptsService implements InitQuestionAttemptsUseCase {

    private static final String QUESTION_FORMAT = "CLOZE_TO_WORD";
    private static final String SESSION_IN_PROGRESS = "IN_PROGRESS";
    private static final String INITIAL_CHAIN_STATUS = "NOT_REVIEWED";
    private static final int DISTRACTOR_COUNT = 3;
    private static final int DISTRACTOR_CANDIDATE_LIMIT = 30;

    private final UserFacadePort userFacade;
    private final StudySessionRepository studySessionRepository;
    private final NotebookVocabBankRepository notebookVocabBankRepository;
    private final QuestionAttemptRepository questionAttemptRepository;
    private final SessionWordRepository sessionWordRepository;
    private final PersonalizedExampleRepository personalizedExampleRepository;
    private final VocabularyRepository vocabularyRepository;
    private final SessionAnswerAttemptResponseMapper responseMapper;

    @Override
    @Transactional
    public StudySessionResponse init(String accountEmail, List<UUID> selectedIds) {
        UUID accountId = userFacade.findAccountIdByEmail(accountEmail).orElseThrow(UserIdentityNotFoundException::new);
        if (selectedIds.isEmpty()) {
            throw new AppException(
                HttpStatus.UNPROCESSABLE_ENTITY,
                "Unprocessable Entity",
                "Không thể tạo phiên với dữ liệu hiện có."
            );
        }
        List<NotebookEntryEntity> selectedEntries = notebookVocabBankRepository.findReadyEntriesByAccountIdAndIds(
            accountId,
            selectedIds
        );
        if (selectedEntries.size() != selectedIds.size()) {
            throw new AppException(
                HttpStatus.UNPROCESSABLE_ENTITY,
                "Unprocessable Entity",
                "Không thể tạo phiên với dữ liệu hiện có."
            );
        }
        Map<UUID, NotebookEntryEntity> entriesById = selectedEntries
            .stream()
            .collect(Collectors.toMap(NotebookEntryEntity::getId, (entry) -> entry));

        Instant createdAt = Instant.now();
        StudySessionEntity session = new StudySessionEntity();
        session.setId(UUID.randomUUID());
        session.setAccount(selectedEntries.getFirst().getAccount());
        session.setTargetSize(selectedIds.size());
        session.setActualSize(0);
        session.setStatus(SESSION_IN_PROGRESS);
        session.setCreatedAt(createdAt);
        session.setUpdatedAt(createdAt);
        StudySessionEntity savedSession = studySessionRepository.save(session);

        List<SessionWordEntity> sessionWords = selectedIds
            .stream()
            .map((entryId) -> {
                SessionWordEntity sessionWord = new SessionWordEntity();
                sessionWord.setId(UUID.randomUUID());
                sessionWord.setStudySession(savedSession);
                sessionWord.setNotebookEntry(entriesById.get(entryId));
                sessionWord.setChainStatus(INITIAL_CHAIN_STATUS);
                return sessionWord;
            })
            .toList();
        sessionWords = sessionWordRepository.saveAll(sessionWords);
        Instant updatedAt = Instant.now();
        session.setActualSize(sessionWords.size());
        session.setUpdatedAt(updatedAt);
        selectedEntries.forEach((entry) -> {
            entry.setReady(false);
            entry.setUpdatedAt(updatedAt);
        });
        notebookVocabBankRepository.saveAll(selectedEntries);
        List<UUID> notebookEntryIds = sessionWords
            .stream()
            .map((sessionWord) -> sessionWord.getNotebookEntry().getId())
            .distinct()
            .toList();
        Map<UUID, String> personalizedExamplesByEntryId = new HashMap<>();
        for (PersonalizedExampleEntity example : personalizedExampleRepository.findActiveByNotebookEntryIds(
            notebookEntryIds
        )) {
            personalizedExamplesByEntryId.putIfAbsent(example.getNotebookEntry().getId(), example.getExample());
        }
        QuestionFormatEntity questionFormat = questionAttemptRepository
            .findByFormat(QUESTION_FORMAT)
            .orElseThrow(() ->
                new AppException(
                    HttpStatus.INTERNAL_SERVER_ERROR,
                    "Internal Server Error",
                    "Đã xảy ra lỗi. Vui lòng thử lại sau."
                )
            );

        List<QuestionAttemptEntity> attempts = new ArrayList<>(sessionWords.size());
        for (SessionWordEntity sessionWord : sessionWords) {
            String word = sessionWord.getNotebookEntry().getVocabulary().getWord();
            String personalizedExample = personalizedExamplesByEntryId.get(sessionWord.getNotebookEntry().getId());
            if (personalizedExample == null) {
                throw new AppException(
                    HttpStatus.INTERNAL_SERVER_ERROR,
                    "Internal Server Error",
                    "Đã xảy ra lỗi. Vui lòng thử lại sau."
                );
            }
            List<String> distractors = getRandomDistractors(word);
            BigDecimal score = sessionWord.getNotebookEntry().getProficiencyScore();

            QuestionAttemptEntity attempt = new QuestionAttemptEntity();
            attempt.setId(UUID.randomUUID());
            attempt.setSessionWord(sessionWord);
            attempt.setNotebookEntry(sessionWord.getNotebookEntry());
            attempt.setQuestionFormat(questionFormat);
            attempt.setPromptContent(createPrompt(word, personalizedExample));
            attempt.setCorrectAnswer(word);
            attempt.setDistractor(distractors);
            attempt.setAttemptNumber(1);
            attempt.setHintMask("");
            attempt.setUserAnswer(null);
            attempt.setAccuracyRate(null);
            attempt.setPBefore(score);
            attempt.setPAfter(score);
            attempt.setAnsweredAt(null);
            attempts.add(attempt);
        }

        List<QuestionAttemptEntity> savedAttempts = new ArrayList<>(questionAttemptRepository.saveAll(attempts));
        Collections.shuffle(savedAttempts);
        for (int queueOrder = 0; queueOrder < savedAttempts.size(); queueOrder++) {
            savedAttempts.get(queueOrder).setQueueOrder(queueOrder);
        }
        savedAttempts = questionAttemptRepository.saveAll(savedAttempts);
        return new StudySessionResponse(
            session.getId(),
            session.getCompletedAt(),
            session.getStatus(),
            session.getTargetSize(),
            savedAttempts.size(),
            sessionWords
                .stream()
                .filter((sessionWord) -> sessionWord.getChainFinishedAt() != null)
                .count(),
            savedAttempts.getFirst().getQueueOrder(),
            savedAttempts.stream().map(responseMapper::toResponse).toList(),
            session.getCreatedAt(),
            session.getUpdatedAt(),
            session.getPausedAt()
        );
    }

    private List<String> getRandomDistractors(String targetWord) {
        List<String> candidates = vocabularyRepository.findRandomWordsExcluding(
            targetWord,
            PageRequest.of(0, DISTRACTOR_CANDIDATE_LIMIT)
        );
        Set<String> seen = new HashSet<>();
        List<String> distractors = candidates
            .stream()
            .filter((candidate) -> candidate != null && !candidate.isBlank())
            .filter((candidate) -> seen.add(candidate.trim().toLowerCase(Locale.ROOT)))
            .limit(DISTRACTOR_COUNT)
            .toList();

        if (distractors.size() != DISTRACTOR_COUNT) {
            throw new AppException(
                HttpStatus.UNPROCESSABLE_ENTITY,
                "Unprocessable Entity",
                "Không đủ dữ liệu để tạo câu hỏi."
            );
        }
        return distractors;
    }

    private String createPrompt(String word, String exampleEn) {
        Pattern wordPattern = Pattern.compile(
            "\\b" + Pattern.quote(word) + "\\b",
            Pattern.CASE_INSENSITIVE | Pattern.UNICODE_CASE
        );
        return wordPattern.matcher(exampleEn.trim()).replaceAll("____");
    }
}
