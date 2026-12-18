package com.evovocab.notebook.infrastructure.adapter.out.persistence;

import java.time.Instant;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface PersonalizedExampleRepository extends JpaRepository<PersonalizedExampleEntity, UUID> {
    @Modifying
    @Query(
        """
        UPDATE PersonalizedExampleEntity example
        SET example.deletedAt = :deletedAt
        WHERE example.notebookEntry.id = :notebookEntryId
          AND example.deletedAt IS NULL
        """
    )
    int markActiveExamplesDeleted(
        @Param("notebookEntryId") UUID notebookEntryId,
        @Param("deletedAt") Instant deletedAt
    );
}
