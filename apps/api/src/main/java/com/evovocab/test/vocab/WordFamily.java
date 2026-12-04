package com.evovocab.test.vocab;

public record WordFamily(Integer id, String rootWord) {
    public static WordFamily fromEntity(WordFamilyEntity entity) {
        return new WordFamily(entity.getId(), entity.getRootWord());
    }
}
