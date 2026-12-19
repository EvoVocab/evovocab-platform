package com.evovocab.notebook.infrastructure.adapter.out.persistence;

import com.evovocab.shared.entities.IdUUID;
import com.evovocab.test.vocab.VocabularyEntity;
import com.evovocab.user.infrastructure.adapter.out.persistence.UserAccountEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

@Entity
@Table(name = "notebook_entries")
@Getter
@Setter
@NoArgsConstructor
public class NotebookEntryEntity extends IdUUID {

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "account_id", nullable = false)
    private UserAccountEntity account;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "vocabulary_id", nullable = false)
    private VocabularyEntity vocabulary;

    @Column(name = "status", nullable = false, length = 20)
    private String status;

    @Column(name = "is_ready", nullable = false)
    private boolean ready;

    @Column(name = "proficiency_score", nullable = false, precision = 5, scale = 2)
    private BigDecimal proficiencyScore;

    @Column(name = "current_level", nullable = false)
    private int currentLevel;

    @Column(name = "highest_level_reached", nullable = false)
    private int highestLevelReached;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "level_counter", nullable = false, columnDefinition = "json")
    private List<Map<String, Object>> levelCounter;

    @Column(name = "due_at", nullable = false)
    private Instant dueAt;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    @Column(name = "deleted_at")
    private Instant deletedAt;
}
