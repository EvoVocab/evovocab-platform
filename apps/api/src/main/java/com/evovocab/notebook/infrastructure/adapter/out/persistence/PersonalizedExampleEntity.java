package com.evovocab.notebook.infrastructure.adapter.out.persistence;

import com.evovocab.shared.entities.IdUUID;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import java.time.Instant;
import java.util.UUID;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

@Entity
@Table(name = "personalized_examples")
@Getter
@Setter
@NoArgsConstructor
public class PersonalizedExampleEntity extends IdUUID {

    @JdbcTypeCode(SqlTypes.BINARY)
    @Column(name = "notebook_entry_id", nullable = false)
    private UUID notebookEntryId;

    @Column(name = "example", nullable = false, length = 200)
    private String example;

    @Column(name = "status", nullable = false, length = 20)
    private String status;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    @Column(name = "deleted_at")
    private Instant deletedAt;
}
