package com.evovocab.test.vocab;

import java.util.List;
import java.util.Optional;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

public interface VocabularyRepository extends JpaRepository<VocabularyEntity, Integer> {
    Optional<VocabularyEntity> findByIdAndDeletedAtIsNull(Integer id);

    Optional<VocabularyEntity> findByDeletedAtIsNullAndWord(String word);

    List<VocabularyEntity> findByDeletedAtIsNullAndWordStartingWithIgnoreCaseOrderByWordAsc(
        String keyword,
        Pageable pageable
    );
}
