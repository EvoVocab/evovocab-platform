package com.evovocab.test.vocab;

import java.util.List;
import java.util.Optional;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class VocabularyService {

    private final int MAX_SIZE_SUGESSIONS = 50;
    private final int MIN_SIZE_SUGESSIONS = 5;
    private final VocabularyRepository repository;

    public VocabularyDetail findDetailedVocabularyById(Integer id) {
        Optional<VocabularyEntity> foundVocabulary = repository.findByIdAndDeletedAtIsNull(id);

        return foundVocabulary.isPresent() ? VocabularyDetail.fromEntity(foundVocabulary.get()) : null;
    }

    public WordFamily findWordFamilyByVocabularyId(Integer id) {
        Optional<VocabularyEntity> foundVocabulary = repository.findByIdAndDeletedAtIsNull(id);
        if (!foundVocabulary.isPresent()) return null;
        VocabularyEntity vocabulary = foundVocabulary.get();

        return WordFamily.fromEntity(vocabulary.getWordFamily());
    }

    public List<Vocabulary> search(String keyword, Integer limit) {
        if (limit == null || limit < MIN_SIZE_SUGESSIONS) {
            limit = MIN_SIZE_SUGESSIONS;
        } else if (limit > MAX_SIZE_SUGESSIONS) {
            limit = MAX_SIZE_SUGESSIONS;
        }

        return repository
            .findByDeletedAtIsNullAndWordStartingWithIgnoreCaseOrderByWordAsc(keyword, PageRequest.of(0, limit))
            .stream()
            .map(Vocabulary::fromEntity)
            .toList();
    }
}
