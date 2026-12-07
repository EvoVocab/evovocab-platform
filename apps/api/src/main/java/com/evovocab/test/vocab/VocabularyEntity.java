package com.evovocab.test.vocab;

import com.evovocab.shared.entities.IntegerIdAutoIncrement;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import java.time.Instant;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "vocabularies")
@Getter
@Setter
@NoArgsConstructor
public class VocabularyEntity extends IntegerIdAutoIncrement {

    @ManyToOne
    @JoinColumn(name = "word_family_id")
    private WordFamilyEntity wordFamily;

    @Column(name = "word", nullable = false, length = 45, unique = true)
    private String word;

    @Column(name = "meaning_vi", nullable = false, length = 255)
    private String meaningVi;

    @Column(name = "definition_en", length = 500)
    private String definitionEn;

    @Column(name = "part_of_speech", nullable = false, length = 20)
    private String partOfSpeech;

    @Column(name = "ipa_uk", nullable = false, length = 60)
    private String ipaUk;

    @Column(name = "ipa_us", nullable = false, length = 60)
    private String ipaUs;

    @Column(name = "example_en", nullable = false, length = 200)
    private String exampleEn;

    @Column(name = "example_vi", nullable = false, length = 255)
    private String exampleVi;

    @Column(name = "cefr_level", nullable = false, length = 2, columnDefinition = "CHAR(2)")
    private String cefrLevel;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    @Column(name = "deleted_at")
    private Instant deletedAt;
}
