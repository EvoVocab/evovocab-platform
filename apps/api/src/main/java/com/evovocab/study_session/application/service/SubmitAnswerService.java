package com.evovocab.study_session.application.service;

import com.evovocab.notebook.infrastructure.adapter.out.persistence.NotebookEntryEntity;
import com.evovocab.notebook.infrastructure.adapter.out.persistence.NotebookVocabBankRepository;
import com.evovocab.shared.constants.StudySessionRules;
import com.evovocab.shared.exceptions.AppException;
import com.evovocab.study_session.application.port.in.SubmitAnswerUseCase;
import com.evovocab.study_session.infrastructure.adapter.in.web.dto.SessionAnswerAttemptResponse;
import com.evovocab.study_session.infrastructure.adapter.in.web.dto.responses.SubmitAnswerResponse;
import com.evovocab.study_session.infrastructure.adapter.out.persistence.QuestionAttemptEntity;
import com.evovocab.study_session.infrastructure.adapter.out.persistence.QuestionAttemptRepository;
import com.evovocab.study_session.infrastructure.adapter.out.persistence.SessionWordEntity;
import com.evovocab.study_session.infrastructure.adapter.out.persistence.SessionWordRepository;
import com.evovocab.study_session.infrastructure.adapter.out.persistence.StudySessionEntity;
import com.evovocab.study_session.infrastructure.adapter.out.persistence.StudySessionRepository;
import com.evovocab.user.application.port.out.UserFacadePort;
import com.evovocab.user.domain.exception.UserIdentityNotFoundException;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Instant;
import java.util.ArrayList;
import java.util.Collections;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class SubmitAnswerService implements SubmitAnswerUseCase {

    private static final String SESSION_IN_PROGRESS = "IN_PROGRESS";
    private static final String SESSION_COMPLETED = "COMPLETED";
    private static final String NOTEBOOK_NEW = "NEW";
    private static final String NOTEBOOK_REVIEWING = "REVIEWING";
    private static final String CHAIN_COMPLETED = "COMPLETED";
    private static final String CHAIN_INCOMPLETE = "INCOMPLETE";
    private static final String QUESTION_CATEGORY_MULTIPLE_CHOICE = "MULTIPLE_CHOICE";

    private final UserFacadePort userFacade;
    private final StudySessionRepository studySessionRepository;
    private final QuestionAttemptRepository questionAttemptRepository;
    private final SessionWordRepository sessionWordRepository;
    private final NotebookVocabBankRepository notebookVocabBankRepository;
    private final SessionAnswerAttemptResponseMapper responseMapper;

    @Override
    @Transactional
    public SubmitAnswerResponse submitAnswer(String accountEmail, UUID sessionId, UUID attemptId, String userAnswer) {
        UUID accountId = userFacade.findAccountIdByEmail(accountEmail).orElseThrow(UserIdentityNotFoundException::new);
        StudySessionEntity session = studySessionRepository
            .findActiveByIdAndAccountIdForUpdate(sessionId, accountId)
            .orElseThrow(() -> new AppException(HttpStatus.NOT_FOUND, "Not Found", "Không tìm thấy phiên ôn tập."));

        if (!SESSION_IN_PROGRESS.equals(session.getStatus())) {
            throw conflict();
        }

        QuestionAttemptEntity attempt = questionAttemptRepository
            .findByIdAndSessionId(attemptId, sessionId)
            .orElseThrow(() -> new AppException(HttpStatus.NOT_FOUND, "Not Found", "Không tìm thấy lượt trả lời."));

        if (attempt.getAnsweredAt() != null || !Objects.equals(session.getContinueIndex(), attempt.getId())) {
            throw conflict();
        }

        BigDecimal weight = StudySessionRules.QUESTION_WEIGHTS.get(attempt.getQuestionFormat().getFormat());
        if (
            weight == null ||
            attempt.getQuestionFormat().isWriting() ||
            !QUESTION_CATEGORY_MULTIPLE_CHOICE.equals(attempt.getQuestionFormat().getQuestionCategory()) ||
            attempt.getDistractor() == null
        ) {
            throw conflict();
        }
        if (!isValidOption(attempt, userAnswer)) {
            throw new AppException(HttpStatus.BAD_REQUEST, "Bad Request", "Đáp án không hợp lệ.");
        }

        boolean isCorrect = attempt.getCorrectAnswer().equals(userAnswer);
        int scoreFactor = isCorrect ? StudySessionRules.CORRECT_SCORE_FACTOR : StudySessionRules.INCORRECT_SCORE_FACTOR;
        BigDecimal pBefore = Objects.requireNonNullElse(
            attempt.getPBefore(),
            attempt.getNotebookEntry().getProficiencyScore()
        );
        BigDecimal pAfter = pBefore
            .add(weight.multiply(BigDecimal.valueOf(scoreFactor)))
            .max(BigDecimal.ZERO)
            .min(BigDecimal.valueOf(100))
            .setScale(2, RoundingMode.HALF_UP);
        Instant now = Instant.now();

        attempt.setUserAnswer(userAnswer);
        attempt.setAccuracyRate(isCorrect ? BigDecimal.ONE : BigDecimal.ZERO);
        attempt.setSFactor(Byte.valueOf((byte) scoreFactor));
        attempt.setPBefore(pBefore);
        attempt.setPAfter(pAfter);
        attempt.setAnsweredAt(now);

        SessionWordEntity sessionWord = attempt.getSessionWord();
        NotebookEntryEntity notebookEntry = attempt.getNotebookEntry();

        if (attempt.getAttemptNumber() == 1) {
            updateFirstAttempt(session, sessionWord, notebookEntry, attempt, isCorrect, pAfter, now);
        } else if (attempt.getAttemptNumber() == 2) {
            finishRetry(sessionWord, notebookEntry, now);
        } else {
            throw conflict();
        }

        questionAttemptRepository.save(attempt);
        sessionWordRepository.save(sessionWord);
        notebookVocabBankRepository.save(notebookEntry);

        QuestionAttemptEntity nextAttempt = questionAttemptRepository
            .findUnansweredBySessionId(sessionId)
            .stream()
            .findFirst()
            .orElse(null);
        if (nextAttempt == null) {
            session.setStatus(SESSION_COMPLETED);
            session.setCompletedAt(now);
            session.setContinueIndex(null);
        } else {
            session.setContinueIndex(nextAttempt.getId());
        }
        session.setUpdatedAt(now);
        studySessionRepository.save(session);

        SessionAnswerAttemptResponse attemptResponse = responseMapper.toResponse(attempt);
        SessionAnswerAttemptResponse nextAttemptResponse =
            nextAttempt == null ? null : responseMapper.toResponse(nextAttempt);
        int currentQueueIndex = nextAttempt == null ? session.getActualSize() : nextAttempt.getQueueOrder();

        return new SubmitAnswerResponse(
            isCorrect,
            attempt.getCorrectAnswer(),
            attemptResponse,
            nextAttemptResponse,
            new SubmitAnswerResponse.SessionState(
                session.getStatus(),
                session.getActualSize(),
                currentQueueIndex,
                session.getCompletedAt()
            )
        );
    }

    private void updateFirstAttempt(
        StudySessionEntity session,
        SessionWordEntity sessionWord,
        NotebookEntryEntity notebookEntry,
        QuestionAttemptEntity attempt,
        boolean isCorrect,
        BigDecimal pAfter,
        Instant now
    ) {
        notebookEntry.setProficiencyScore(pAfter);
        if (NOTEBOOK_NEW.equals(notebookEntry.getStatus())) {
            notebookEntry.setStatus(NOTEBOOK_REVIEWING);
        }
        notebookEntry.setUpdatedAt(now);

        if (isCorrect) {
            sessionWord.setChainStatus(CHAIN_COMPLETED);
            sessionWord.setFirstTryCorrect(true);
            sessionWord.setChainFinishedAt(now);
            LevelCounterUpdate counterUpdate = incrementLevelCounter(notebookEntry);
            int currentLevel = notebookEntry.getCurrentLevel();
            int nextLevel = currentLevel + 1;
            if (
                currentLevel < StudySessionRules.MAX_LEVEL &&
                StudySessionRules.levelForScore(pAfter) == nextLevel &&
                counterUpdate.currentLevelIsFull()
            ) {
                notebookEntry.setCurrentLevel(nextLevel);
                notebookEntry.setHighestLevelReached(Math.max(notebookEntry.getHighestLevelReached(), nextLevel));
                ensureLevelCounterExists(notebookEntry, nextLevel);
            }
            notebookEntry.setReady(true);
            notebookEntry.setDueAt(now.plusSeconds(StudySessionRules.waitingMinutesForScore(pAfter) * 60));
            return;
        }

        session.setActualSize(session.getActualSize() + 1);
        sessionWord.setChainStatus(CHAIN_INCOMPLETE);
        sessionWord.setFirstTryCorrect(false);
        sessionWord.setDowngraded(true);
        notebookEntry.setReady(false);
        int currentLevel = notebookEntry.getCurrentLevel();
        if (
            currentLevel > 1 &&
            pAfter.compareTo(BigDecimal.valueOf(StudySessionRules.lowerBoundForLevel(currentLevel))) < 0
        ) {
            notebookEntry.setCurrentLevel(currentLevel - 1);
        }

        QuestionAttemptEntity retry = createRetryAttempt(attempt, session.getActualSize(), pAfter);
        QuestionAttemptEntity savedRetry = questionAttemptRepository.save(retry);
        attempt.setDowngradesTo(savedRetry);
    }

    private void finishRetry(SessionWordEntity sessionWord, NotebookEntryEntity notebookEntry, Instant now) {
        sessionWord.setChainStatus(CHAIN_COMPLETED);
        sessionWord.setChainFinishedAt(now);
        notebookEntry.setReady(true);
        notebookEntry.setDueAt(
            now.plusSeconds(StudySessionRules.waitingMinutesForScore(notebookEntry.getProficiencyScore()) * 60)
        );
        notebookEntry.setUpdatedAt(now);
    }

    private QuestionAttemptEntity createRetryAttempt(QuestionAttemptEntity attempt, int actualSize, BigDecimal pAfter) {
        QuestionAttemptEntity retry = new QuestionAttemptEntity();
        retry.setId(UUID.randomUUID());
        retry.setSessionWord(attempt.getSessionWord());
        retry.setNotebookEntry(attempt.getNotebookEntry());
        retry.setQuestionFormat(attempt.getQuestionFormat());
        retry.setPromptContent(attempt.getPromptContent());
        retry.setCorrectAnswer(attempt.getCorrectAnswer());
        List<String> distractors = new ArrayList<>(attempt.getDistractor());
        Collections.shuffle(distractors);
        retry.setDistractor(distractors);
        retry.setAttemptNumber(2);
        retry.setHintMask(attempt.getHintMask());
        retry.setQueueOrder(actualSize);
        retry.setPBefore(pAfter);
        retry.setPAfter(pAfter);
        return retry;
    }

    private boolean isValidOption(QuestionAttemptEntity attempt, String userAnswer) {
        if (attempt.getCorrectAnswer().equals(userAnswer)) {
            return true;
        }
        return attempt.getDistractor() != null && attempt.getDistractor().contains(userAnswer);
    }

    private LevelCounterUpdate incrementLevelCounter(NotebookEntryEntity notebookEntry) {
        int level = notebookEntry.getCurrentLevel();
        if (level == StudySessionRules.MAX_LEVEL) {
            return new LevelCounterUpdate(true);
        }
        List<Map<String, Object>> counters = copyLevelCounter(notebookEntry);
        Map<String, Object> counter = findCounter(counters, level);
        if (counter == null) {
            counter = createCounter(level, 0);
            counters.add(counter);
        }
        int attemptCount = numberValue(counter, "attemptCount");
        int maxAttempts = numberValue(counter, "maxAttempts");
        int updatedAttemptCount = Math.min(maxAttempts, attemptCount + 1);
        counter.put("attemptCount", updatedAttemptCount);
        notebookEntry.setLevelCounter(counters);
        return new LevelCounterUpdate(updatedAttemptCount >= maxAttempts);
    }

    private void ensureLevelCounterExists(NotebookEntryEntity notebookEntry, int level) {
        List<Map<String, Object>> counters = copyLevelCounter(notebookEntry);
        if (findCounter(counters, level) == null) {
            counters.add(createCounter(level, 0));
            notebookEntry.setLevelCounter(counters);
        }
    }

    private List<Map<String, Object>> copyLevelCounter(NotebookEntryEntity notebookEntry) {
        List<Map<String, Object>> currentCounters = notebookEntry.getLevelCounter();
        if (currentCounters == null) {
            throw new AppException(
                HttpStatus.INTERNAL_SERVER_ERROR,
                "Internal Server Error",
                "Đã xảy ra lỗi. Vui lòng thử lại sau."
            );
        }
        List<Map<String, Object>> counters = new ArrayList<>(currentCounters.size());
        for (Map<String, Object> currentCounter : currentCounters) {
            counters.add(new HashMap<>(currentCounter));
        }
        return counters;
    }

    private Map<String, Object> findCounter(List<Map<String, Object>> counters, int level) {
        return counters
            .stream()
            .filter((counter) -> numberValue(counter, "fromLevel") == level)
            .findFirst()
            .orElse(null);
    }

    private Map<String, Object> createCounter(int level, int attemptCount) {
        Integer maxAttempts = StudySessionRules.MAX_ATTEMPTS_BY_LEVEL.get(level);
        if (maxAttempts == null) {
            throw new IllegalArgumentException("No attempt limit for study level");
        }
        Map<String, Object> counter = new HashMap<>();
        counter.put("fromLevel", level);
        counter.put("attemptCount", attemptCount);
        counter.put("maxAttempts", maxAttempts);
        return counter;
    }

    private int numberValue(Map<String, Object> counter, String key) {
        Object value = counter.get(key);
        if (value instanceof Number number) {
            return number.intValue();
        }
        throw new AppException(
            HttpStatus.INTERNAL_SERVER_ERROR,
            "Internal Server Error",
            "Đã xảy ra lỗi. Vui lòng thử lại sau."
        );
    }

    private AppException conflict() {
        return new AppException(HttpStatus.CONFLICT, "Conflict", "Không thể trả lời lượt câu hỏi này.");
    }

    private record LevelCounterUpdate(boolean currentLevelIsFull) {}
}
