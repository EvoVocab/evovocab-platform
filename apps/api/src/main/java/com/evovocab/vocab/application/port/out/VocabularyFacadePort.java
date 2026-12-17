package com.evovocab.vocab.application.port.out;

import java.util.List;

public interface VocabularyFacadePort {
    VocabularyBankPage findBankPage(String keyword, List<String> cefrLevels, int page, int size);
}
