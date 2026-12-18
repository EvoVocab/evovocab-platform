package com.evovocab.notebook.infrastructure.adapter.out.persistence;

import java.util.Collection;
import java.util.Optional;
import java.util.Set;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface NotebookVocabBankRepository extends JpaRepository<NotebookEntryEntity, UUID> {
    @Query(
        """
        SELECT entry
        FROM NotebookEntryEntity entry
        WHERE entry.id = :id
          AND entry.account.id = :accountId
          AND entry.deletedAt IS NULL
        """
    )
    Optional<NotebookEntryEntity> findByIdAndAccountIdAndDeletedAtIsNull(
        @Param("id") UUID id,
        @Param("accountId") UUID accountId
    );

    @Query(
        """
        SELECT DISTINCT entry.vocabulary.id
        FROM NotebookEntryEntity entry
        WHERE entry.account.id = :accountId
          AND entry.vocabulary.id IN :vocabularyIds
          AND entry.deletedAt IS NULL
        """
    )
    Set<Integer> findSavedVocabularyIds(
        @Param("accountId") UUID accountId,
        @Param("vocabularyIds") Collection<Integer> vocabularyIds
    );
}
