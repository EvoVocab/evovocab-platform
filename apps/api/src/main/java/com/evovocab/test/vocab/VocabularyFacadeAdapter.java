package com.evovocab.test.vocab;

import com.evovocab.vocab.application.port.out.VocabularyBankItem;
import com.evovocab.vocab.application.port.out.VocabularyBankPage;
import com.evovocab.vocab.application.port.out.VocabularyDetails;
import com.evovocab.vocab.application.port.out.VocabularyFacadePort;
import java.util.List;
import java.util.Optional;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class VocabularyFacadeAdapter implements VocabularyFacadePort {

    private static final int MAX_PAGE_SIZE = 100;
    private static final List<String> ALL_CEFR_LEVELS = List.of("A1", "A2", "B1", "B2", "C1", "C2");

    private final VocabularyRepository vocabularyRepository;

    @Override
    public VocabularyBankPage findBankPage(String keyword, List<String> cefrLevels, int page, int size) {
        int safePage = Math.max(page, 0);
        int safeSize = Math.max(1, Math.min(size, MAX_PAGE_SIZE));
        String normalizedKeyword = keyword == null || keyword.isBlank() ? null : keyword.trim();
        List<String> levels = cefrLevels == null || cefrLevels.isEmpty() ? ALL_CEFR_LEVELS : cefrLevels;

        Page<VocabularyEntity> result = vocabularyRepository.searchVocabularyBank(
            normalizedKeyword,
            levels,
            PageRequest.of(safePage, safeSize)
        );

        List<VocabularyBankItem> items = result
            .getContent()
            .stream()
            .map((vocabulary) ->
                new VocabularyBankItem(
                    vocabulary.getId(),
                    vocabulary.getWord(),
                    vocabulary.getPartOfSpeech(),
                    vocabulary.getIpaUk(),
                    vocabulary.getIpaUs(),
                    vocabulary.getMeaningVi(),
                    vocabulary.getCefrLevel()
                )
            )
            .toList();

        return new VocabularyBankPage(items, result.getNumber(), result.hasNext(), result.getTotalElements());
    }

    @Override
    public Optional<VocabularyBankItem> findById(Integer id) {
        return vocabularyRepository
            .findByIdAndDeletedAtIsNull(id)
            .map((vocabulary) ->
                new VocabularyBankItem(
                    vocabulary.getId(),
                    vocabulary.getWord(),
                    vocabulary.getPartOfSpeech(),
                    vocabulary.getIpaUk(),
                    vocabulary.getIpaUs(),
                    vocabulary.getMeaningVi(),
                    vocabulary.getCefrLevel()
                )
            );
    }

    @Override
    public Optional<VocabularyDetails> findDetailsById(Integer id) {
        return vocabularyRepository
            .findByIdAndDeletedAtIsNull(id)
            .map((vocabulary) ->
                new VocabularyDetails(
                    vocabulary.getId(),
                    vocabulary.getWord(),
                    vocabulary.getPartOfSpeech(),
                    vocabulary.getIpaUk(),
                    vocabulary.getIpaUs(),
                    vocabulary.getCefrLevel(),
                    vocabulary.getMeaningVi(),
                    vocabulary.getDefinitionEn(),
                    vocabulary.getExampleEn(),
                    vocabulary.getExampleVi()
                )
            );
    }

    @Override
    public List<VocabularyDetails> findDetailsByIds(List<Integer> ids) {
        return vocabularyRepository
            .findDetailsByIds(ids)
            .stream()
            .map((vocabulary) ->
                new VocabularyDetails(
                    vocabulary.getId(),
                    vocabulary.getWord(),
                    vocabulary.getPartOfSpeech(),
                    vocabulary.getIpaUk(),
                    vocabulary.getIpaUs(),
                    vocabulary.getCefrLevel(),
                    vocabulary.getMeaningVi(),
                    vocabulary.getDefinitionEn(),
                    vocabulary.getExampleEn(),
                    vocabulary.getExampleVi()
                )
            )
            .toList();
    }
}
