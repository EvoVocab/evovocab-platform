package com.evovocab.notebook.infrastructure.adapter.in.web.dto;

import java.util.List;

public record ReadyNotebookEntryPageResponse(
    List<ReadyNotebookEntryResponse> items,
    int page,
    boolean hasNext,
    long total
) {}
