package com.evovocab.test.vocab;

import com.fasterxml.jackson.annotation.JsonInclude;

@JsonInclude(JsonInclude.Include.NON_NULL)
public record VocabularyDetail(
    Integer id,
    String word,
    String meaningVi,
    String definitionEn,
    String partOfSpeech,
    String ipaUk,
    String ipaUs,
    String exampleEn,
    String exampleVi,
    String cefrLevel
) {
    public static VocabularyDetail fromEntity(VocabularyEntity entity) {
        return new VocabularyDetail(
            entity.getId(),
            entity.getWord(),
            entity.getMeaningVi(),
            entity.getDefinitionEn(),
            entity.getPartOfSpeech(),
            entity.getIpaUk(),
            entity.getIpaUs(),
            entity.getExampleEn(),
            entity.getExampleVi(),
            entity.getCefrLevel()
        );
    }
}
