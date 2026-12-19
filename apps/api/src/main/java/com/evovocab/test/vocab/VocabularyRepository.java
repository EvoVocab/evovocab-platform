package com.evovocab.test.vocab;

import java.util.List;
import java.util.Optional;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface VocabularyRepository extends JpaRepository<VocabularyEntity, Integer> {
    Optional<VocabularyEntity> findByIdAndDeletedAtIsNull(Integer id);

    @Query(
        """
        SELECT vocabulary
        FROM VocabularyEntity vocabulary
        WHERE vocabulary.id IN :ids
        """
    )
    List<VocabularyEntity> findDetailsByIds(@Param("ids") List<Integer> ids);

    Optional<VocabularyEntity> findByDeletedAtIsNullAndWord(String word);

    @Query(
        """
        SELECT vocabulary.word
        FROM VocabularyEntity vocabulary
        WHERE vocabulary.deletedAt IS NULL
          AND LOWER(vocabulary.word) <> LOWER(:targetWord)
        ORDER BY function('rand')
        """
    )
    List<String> findRandomWordsExcluding(@Param("targetWord") String targetWord, Pageable pageable);

    @Query(
        value = """
        SELECT vocabulary
        FROM VocabularyEntity vocabulary
        WHERE vocabulary.deletedAt IS NULL
          AND (:keyword IS NULL OR LOWER(vocabulary.word) LIKE LOWER(CONCAT('%', :keyword, '%')))
          AND vocabulary.cefrLevel IN :cefrLevels
        ORDER BY vocabulary.word ASC
        """,
        countQuery = """
        SELECT COUNT(vocabulary)
        FROM VocabularyEntity vocabulary
        WHERE vocabulary.deletedAt IS NULL
          AND (:keyword IS NULL OR LOWER(vocabulary.word) LIKE LOWER(CONCAT('%', :keyword, '%')))
          AND vocabulary.cefrLevel IN :cefrLevels
        """
    )
    Page<VocabularyEntity> searchVocabularyBank(
        @Param("keyword") String keyword,
        @Param("cefrLevels") List<String> cefrLevels,
        Pageable pageable
    );

    @Query(
        """
        SELECT vocabulary
        FROM VocabularyEntity vocabulary
        WHERE vocabulary.wordFamily.id = (
            SELECT sourceVocabulary.wordFamily.id
            FROM VocabularyEntity sourceVocabulary
            WHERE sourceVocabulary.id = :vocabularyId
        )
        AND vocabulary.id <> :vocabularyId
        """
    )
    List<VocabularyEntity> findAllFamilyMemebers(@Param("vocabularyId") Integer vocabularyId);

    @Query(
        """
        SELECT vocabulary
        FROM VocabularyEntity vocabulary
        WHERE vocabulary.deletedAt IS NULL
          AND LOWER(vocabulary.word) LIKE LOWER(CONCAT(:keyword, '%'))
        ORDER BY vocabulary.word ASC
        """
    )
    List<VocabularyEntity> searchByWordPrefix(@Param("keyword") String keyword, Pageable pageable);
}
