package com.evovocab.notebook.infrastructure.adapter.out.persistence;

import java.util.Collection;
import java.util.Optional;
import java.util.Set;
import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface NotebookVocabBankRepository extends JpaRepository<NotebookEntryEntity, UUID> {
    @Query(
        """
        SELECT CASE WHEN COUNT(entry) > 0 THEN true ELSE false END
        FROM NotebookEntryEntity entry
        WHERE entry.account.id = :accountId
          AND entry.vocabulary.id = :vocabularyId
          AND entry.deletedAt IS NULL
        """
    )
    boolean existsActiveEntry(@Param("accountId") UUID accountId, @Param("vocabularyId") Integer vocabularyId);

    @Query(
        value = """
        SELECT entry
        FROM NotebookEntryEntity entry
        WHERE entry.account.id = :accountId
          AND entry.deletedAt IS NULL
        ORDER BY entry.dueAt ASC, entry.id ASC
        """,
        countQuery = """
        SELECT COUNT(entry)
        FROM NotebookEntryEntity entry
        WHERE entry.account.id = :accountId
          AND entry.deletedAt IS NULL
        """
    )
    Page<NotebookEntryEntity> findNotebookEntriesByAccountId(@Param("accountId") UUID accountId, Pageable pageable);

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
