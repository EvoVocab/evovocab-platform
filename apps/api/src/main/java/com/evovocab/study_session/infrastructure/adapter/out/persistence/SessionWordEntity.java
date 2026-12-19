package com.evovocab.study_session.infrastructure.adapter.out.persistence;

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

    @Column(name = "chain_finished_at")
    private Instant chainFinishedAt;
}
