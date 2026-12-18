package com.evovocab.notebook.infrastructure.adapter.in.web.dto;

import java.util.List;

public record NotebookVocabBankPageResponse(
    List<NotebookVocabBankResponse> items,
    int page,
    boolean hasNext,
    long total
) {}
