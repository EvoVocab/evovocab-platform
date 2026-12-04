package com.evovocab.test.vocab;

import com.fasterxml.jackson.annotation.JsonInclude;

@JsonInclude(JsonInclude.Include.NON_NULL)
public record Vocabulary(
    Integer id,
    WordFamily wordFamily,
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
    public static Vocabulary fromEntity(VocabularyEntity entity) {
        return new Vocabulary(
            entity.getId(),
            entity.getWordFamily() == null ? null : WordFamily.fromEntity(entity.getWordFamily()),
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
