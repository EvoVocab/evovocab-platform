package com.evovocab.notebook.infrastructure.adapter.out.persistence;

import java.time.Instant;
import java.util.Collection;
import java.util.List;
import java.util.Optional;
import java.util.Set;
import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface NotebookVocabBankRepository extends JpaRepository<NotebookEntryEntity, UUID> {
    @Modifying(flushAutomatically = true)
    @Query(
        """
        UPDATE NotebookEntryEntity entry
        SET entry.ready = true,
            entry.updatedAt = :updatedAt
        WHERE entry.id IN (
            SELECT sessionWord.notebookEntry.id
            FROM SessionWordEntity sessionWord
            WHERE sessionWord.studySession.id = :sessionId
              AND sessionWord.chainStatus IN :chainStatuses
        )
        """
    )
    int markSessionEntriesReady(
        @Param("sessionId") UUID sessionId,
        @Param("chainStatuses") List<String> chainStatuses,
        @Param("updatedAt") Instant updatedAt
    );

    @Query(
        """
        SELECT entry
        FROM NotebookEntryEntity entry
        WHERE entry.account.id = :accountId
          AND entry.id IN :notebookEntryIds
          AND entry.deletedAt IS NULL
          AND entry.ready = true
          AND entry.status IN ('NEW', 'REVIEWING')
        """
    )
    List<NotebookEntryEntity> findReadyEntriesByAccountIdAndIds(
        @Param("accountId") UUID accountId,
        @Param("notebookEntryIds") List<UUID> notebookEntryIds
    );

    @Query(
        value = """
        SELECT entry
        FROM NotebookEntryEntity entry
        WHERE entry.account.id = :accountId
          AND entry.deletedAt IS NULL
          AND entry.ready = true
          AND entry.dueAt <= CURRENT_TIMESTAMP
          AND (
              :keyword IS NULL
              OR LOWER(entry.vocabulary.word) LIKE LOWER(CONCAT('%', :keyword, '%'))
              OR LOWER(entry.vocabulary.meaningVi) LIKE LOWER(CONCAT('%', :keyword, '%'))
          )
        ORDER BY entry.proficiencyScore ASC, entry.createdAt ASC, entry.id ASC
        """,
        countQuery = """
        SELECT COUNT(entry)
        FROM NotebookEntryEntity entry
        WHERE entry.account.id = :accountId
          AND entry.deletedAt IS NULL
          AND entry.ready = true
          AND entry.dueAt <= CURRENT_TIMESTAMP
          AND (
              :keyword IS NULL
              OR LOWER(entry.vocabulary.word) LIKE LOWER(CONCAT('%', :keyword, '%'))
              OR LOWER(entry.vocabulary.meaningVi) LIKE LOWER(CONCAT('%', :keyword, '%'))
          )
        """
    )
    Page<NotebookEntryEntity> findReadyEntriesByAccountIdAndKeyword(
        @Param("accountId") UUID accountId,
        @Param("keyword") String keyword,
        Pageable pageable
    );

    @Query(
        """
        SELECT entry.currentLevel AS level, COUNT(entry) AS count
        FROM NotebookEntryEntity entry
        WHERE entry.account.id = :accountId
          AND entry.deletedAt IS NULL
        GROUP BY entry.currentLevel
        """
    )
    List<NotebookLevelCount> countActiveEntriesByLevel(@Param("accountId") UUID accountId);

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
          AND (:keyword IS NULL OR LOWER(entry.vocabulary.word) LIKE LOWER(CONCAT('%', :keyword, '%')))
          AND (:currentLevel IS NULL OR entry.currentLevel IN :currentLevel)
          AND (:status IS NULL OR entry.status IN :status)
          AND (:cefrLevel IS NULL OR entry.vocabulary.cefrLevel IN :cefrLevel)
        ORDER BY entry.dueAt ASC, entry.id ASC
        """,
        countQuery = """
        SELECT COUNT(entry)
        FROM NotebookEntryEntity entry
        WHERE entry.account.id = :accountId
          AND entry.deletedAt IS NULL
          AND (:keyword IS NULL OR LOWER(entry.vocabulary.word) LIKE LOWER(CONCAT('%', :keyword, '%')))
          AND (:currentLevel IS NULL OR entry.currentLevel IN :currentLevel)
          AND (:status IS NULL OR entry.status IN :status)
          AND (:cefrLevel IS NULL OR entry.vocabulary.cefrLevel IN :cefrLevel)
        """
    )
    Page<NotebookEntryEntity> findNotebookEntries(
        @Param("accountId") UUID accountId,
        @Param("keyword") String keyword,
        @Param("currentLevel") List<Integer> currentLevel,
        @Param("status") List<String> status,
        @Param("cefrLevel") List<String> cefrLevel,
        Pageable pageable
    );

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
