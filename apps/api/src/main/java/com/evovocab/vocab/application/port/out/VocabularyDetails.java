package com.evovocab.vocab.application.port.out;

public record VocabularyDetails(
    Integer id,
    String word,
    String partOfSpeech,
    String ipaUk,
    String ipaUs,
    String cefrLevel,
    String topic,
    String meaningVi,
    String definitionEn,
    String exampleEn,
    String exampleVi
) {}
