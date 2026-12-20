package com.evovocab.study_session.application.service;

import com.evovocab.study_session.infrastructure.adapter.in.web.dto.responses.SessionAnswerAttemptResponse;
import com.evovocab.study_session.infrastructure.adapter.out.persistence.QuestionAttemptEntity;
import java.math.BigDecimal;
import java.util.Objects;
import org.springframework.stereotype.Component;

@Component
public class SessionAnswerAttemptResponseMapper {

    public SessionAnswerAttemptResponse toResponse(QuestionAttemptEntity attempt) {
        String questionType = attempt.getQuestionFormat().getFormat();
        if ("CLOZE_TO_WORD".equals(questionType)) {
            questionType = "FILL_BLANK_TO_WORD";
        }
        String userAnswer = attempt.getUserAnswer();
        BigDecimal scoreBefore = Objects.requireNonNullElse(
            attempt.getPBefore(),
            attempt.getNotebookEntry().getProficiencyScore()
        );
        BigDecimal scoreAfter = Objects.requireNonNullElse(attempt.getPAfter(), scoreBefore);
        Boolean isCorrect =
            userAnswer == null ? null : Objects.equals(userAnswer.trim(), attempt.getCorrectAnswer().trim());

        return new SessionAnswerAttemptResponse(
            attempt.getId(),
            attempt.getSessionWord().getId(),
            attempt.getNotebookEntry().getVocabulary().getWord(),
            attempt.getAttemptNumber(),
            questionType,
            attempt.getPromptContent(),
            questionType.startsWith("AUDIO_"),
            attempt.getDistractor(),
            attempt.getHintMask(),
            userAnswer,
            attempt.getCorrectAnswer(),
            isCorrect,
            attempt.getAccuracyRate(),
            attempt.getAnsweredAt(),
            scoreBefore,
            scoreAfter
        );
    }
}
