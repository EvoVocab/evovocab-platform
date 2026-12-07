package com.evovocab.test.vocab;

import java.util.List;
import java.util.Optional;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface VocabularyRepository extends JpaRepository<VocabularyEntity, Integer> {
    Optional<VocabularyEntity> findByIdAndDeletedAtIsNull(Integer id);

    Optional<VocabularyEntity> findByDeletedAtIsNullAndWord(String word);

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
