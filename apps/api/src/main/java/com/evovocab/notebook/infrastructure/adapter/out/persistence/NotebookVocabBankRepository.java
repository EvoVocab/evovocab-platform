package com.evovocab.notebook.infrastructure.adapter.out.persistence;

import java.util.Collection;
import java.util.Set;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface NotebookVocabBankRepository extends JpaRepository<NotebookEntryEntity, UUID> {
    @Query(
        """
        SELECT DISTINCT entry.vocabularyId
        FROM NotebookEntryEntity entry
        WHERE entry.accountId = :accountId
          AND entry.vocabularyId IN :vocabularyIds
          AND entry.deletedAt IS NULL
        """
    )
    Set<Integer> findSavedVocabularyIds(
        @Param("accountId") UUID accountId,
        @Param("vocabularyIds") Collection<Integer> vocabularyIds
    );
}
