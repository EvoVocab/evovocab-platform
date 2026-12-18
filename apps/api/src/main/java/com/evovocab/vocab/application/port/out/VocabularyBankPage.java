package com.evovocab.vocab.application.port.out;

import java.util.List;

public record VocabularyBankPage(List<VocabularyBankItem> items, int page, boolean hasNext, long total) {}
