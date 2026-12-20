package com.evovocab.notebook.infrastructure.adapter.in.web.dto;

import jakarta.validation.constraints.NotNull;

public record CreateNotebookEntryRequest(@NotNull Integer vocabularyId) {}
