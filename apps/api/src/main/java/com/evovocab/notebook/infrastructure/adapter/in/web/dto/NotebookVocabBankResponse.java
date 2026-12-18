package com.evovocab.notebook.infrastructure.adapter.in.web.dto;

public record NotebookVocabBankResponse(
    Integer id,
    String word,
    String partOfSpeech,
    String ipaUk,
    String ipaUs,
    String meaningVi,
    String cefrLevel,
    String topic,
    boolean isSaved
) {}
