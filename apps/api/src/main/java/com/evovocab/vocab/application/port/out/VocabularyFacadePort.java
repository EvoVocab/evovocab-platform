package com.evovocab.vocab.application.port.out;

import java.util.List;
import java.util.Optional;

public interface VocabularyFacadePort {
    VocabularyBankPage findBankPage(String keyword, List<String> cefrLevels, int page, int size);

    Optional<VocabularyBankItem> findById(Integer id);

    Optional<VocabularyDetails> findDetailsById(Integer id);

    List<VocabularyDetails> findDetailsByIds(List<Integer> ids);
}
