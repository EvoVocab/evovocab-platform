-- changeset VanManhPhan:20261203-02-create-vocabularies
-- preconditions onFail:MARK_RAN
-- precondition-sql-check expectedResult:0 SELECT COUNT(*) FROM information_schema.tables WHERE table_schema = DATABASE() AND LOWER(table_name) = 'vocabularies';
CREATE TABLE IF NOT EXISTS vocabularies (
    id INT AUTO_INCREMENT NOT NULL,
    word_family_id INT NULL,
    word VARCHAR(45) NOT NULL,
    meaning_vi VARCHAR(255) NOT NULL,
    definition_en VARCHAR(500) NULL,
    part_of_speech VARCHAR(20) NOT NULL,
    ipa_uk VARCHAR(60) NOT NULL,
    ipa_us VARCHAR(60) NOT NULL,
    example_en VARCHAR(200) NOT NULL,
    example_vi VARCHAR(255) NOT NULL,
    cefr_level CHAR(2) NOT NULL,
    created_at TIMESTAMP(6) NOT NULL,
    updated_at TIMESTAMP(6) NOT NULL,
    deleted_at TIMESTAMP(6) NULL,
    CONSTRAINT pk_vocabularies PRIMARY KEY (id),
    CONSTRAINT uq_vocabularies_word UNIQUE (word),
    CONSTRAINT fk_vocabularies_word_family FOREIGN KEY (word_family_id) 
        REFERENCES word_families (id) 
        ON DELETE SET NULL,
    CONSTRAINT chk_vocabularies_cefr_level CHECK (cefr_level IN ('A1', 'A2', 'B1', 'B2', 'C1', 'C2'))
)
-- rollback DROP TABLE IF EXISTS vocabularies;