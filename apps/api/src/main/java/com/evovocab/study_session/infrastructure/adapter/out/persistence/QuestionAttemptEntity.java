package com.evovocab.study_session.infrastructure.adapter.out.persistence;

import com.evovocab.notebook.infrastructure.adapter.out.persistence.NotebookEntryEntity;
import com.evovocab.shared.entities.IdUUID;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

@Entity
@Table(name = "question_attempts")
@Getter
@Setter
@NoArgsConstructor
public class QuestionAttemptEntity extends IdUUID {

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "session_word_id", nullable = false)
    private SessionWordEntity sessionWord;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "notebook_entry_id", nullable = false)
    private NotebookEntryEntity notebookEntry;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "question_format_id", nullable = false)
    private QuestionFormatEntity questionFormat;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "downgrades_to_id")
    private QuestionAttemptEntity downgradesTo;

    @Column(name = "prompt_content", nullable = false, columnDefinition = "text")
    private String promptContent;

    @Column(name = "correct_answer", nullable = false, columnDefinition = "text")
    private String correctAnswer;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "distractor", columnDefinition = "json")
    private List<String> distractor;

    @Column(name = "attempt_number", nullable = false)
    private int attemptNumber;

    @Column(name = "hint_mask", length = 255)
    private String hintMask;

    @Column(name = "user_answer", columnDefinition = "text")
    private String userAnswer;

    @Column(name = "accuracy_rate", precision = 5, scale = 2)
    private BigDecimal accuracyRate;

    @Column(name = "queue_order", nullable = false)
    private int queueOrder;

    @Column(name = "p_before", precision = 5, scale = 2)
    private BigDecimal pBefore;

    @Column(name = "p_after", precision = 5, scale = 2)
    private BigDecimal pAfter;

    @Column(name = "s_factor")
    private Byte sFactor;

    @Column(name = "answered_at")
    private Instant answeredAt;
}
