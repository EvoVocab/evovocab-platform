package com.evovocab.study_session.infrastructure.adapter.out.persistence;

import com.evovocab.notebook.infrastructure.adapter.out.persistence.NotebookEntryEntity;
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
@Table(name = "session_words")
@Getter
@Setter
@NoArgsConstructor
public class SessionWordEntity extends IdUUID {

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "study_session_id", nullable = false)
    private StudySessionEntity studySession;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "notebook_entry_id", nullable = false)
    private NotebookEntryEntity notebookEntry;

    @Column(name = "chain_status", nullable = false, length = 20)
    private String chainStatus;

    @Column(name = "is_downgraded", nullable = false)
    private boolean downgraded;

    @Column(name = "first_try_correct", nullable = false)
    private boolean firstTryCorrect;

    @Column(name = "chain_finished_at")
    private Instant chainFinishedAt;
}
