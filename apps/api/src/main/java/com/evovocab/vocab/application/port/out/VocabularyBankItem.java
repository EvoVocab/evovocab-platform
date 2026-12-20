package com.evovocab.vocab.application.port.out;

public record VocabularyBankItem(
    Integer id,
    String word,
    String partOfSpeech,
    String ipaUk,
    String ipaUs,
    String meaningVi,
    String cefrLevel
) {}
