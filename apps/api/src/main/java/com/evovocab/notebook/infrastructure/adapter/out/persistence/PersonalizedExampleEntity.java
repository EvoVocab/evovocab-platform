package com.evovocab.notebook.infrastructure.adapter.out.persistence;

import com.evovocab.shared.entities.IdUUID;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import java.time.Instant;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "personalized_examples")
@Getter
@Setter
@NoArgsConstructor
public class PersonalizedExampleEntity extends IdUUID {

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "notebook_entry_id", nullable = false)
    private NotebookEntryEntity notebookEntry;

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
