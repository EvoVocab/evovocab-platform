package com.evovocab.notebook.infrastructure.adapter.out.persistence;

import com.evovocab.shared.entities.IdUUID;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import java.time.Instant;
import java.util.Map;
import java.util.UUID;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;
import org.hibernate.type.SqlTypes;

@Entity
@Table(name = "notebook_entries")
@Getter
@Setter
@NoArgsConstructor
public class NotebookEntryEntity extends IdUUID {

    @JdbcTypeCode(SqlTypes.BINARY)
    @Column(name = "account_id", nullable = false)
    private UUID accountId;

    @Column(name = "vocabulary_id", nullable = false)
    private Integer vocabularyId;

    @Column(name = "status", nullable = false, length = 20)
    private String status;

    @Column(name = "proficiency_score", nullable = false)
    private int proficiencyScore;

    @Column(name = "current_level", nullable = false)
    private int currentLevel;

    @Column(name = "highest_level_reached", nullable = false)
    private int highestLevelReached;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "level_counter", nullable = false, columnDefinition = "json")
    private Map<String, Object> levelCounter;

    @Column(name = "due_at", nullable = false)
    private Instant dueAt;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    @Column(name = "deleted_at")
    private Instant deletedAt;
}
