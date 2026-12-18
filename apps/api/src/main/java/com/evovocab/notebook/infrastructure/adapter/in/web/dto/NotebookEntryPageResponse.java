package com.evovocab.notebook.infrastructure.adapter.in.web.dto;

import java.util.List;

public record NotebookEntryPageResponse(List<NotebookEntryResponse> items, int page, boolean hasNext, long total) {}
