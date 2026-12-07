package com.evovocab.test.vocab;

import com.evovocab.shared.entities.IntegerIdAutoIncrement;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "word_families")
@Getter
@Setter
@NoArgsConstructor
public class WordFamilyEntity extends IntegerIdAutoIncrement {

    @Column(name = "root_word", nullable = false, length = 45, unique = true)
    private String rootWord;
}
