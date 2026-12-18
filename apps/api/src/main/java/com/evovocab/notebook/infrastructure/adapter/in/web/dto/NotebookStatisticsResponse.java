package com.evovocab.notebook.infrastructure.adapter.in.web.dto;

import java.util.List;

public record NotebookStatisticsResponse(long totalWords, List<NotebookLevelStatResponse> levels) {}
