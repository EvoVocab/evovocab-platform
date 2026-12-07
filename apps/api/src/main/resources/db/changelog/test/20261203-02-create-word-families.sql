-- liquibase formatted sql

-- changeset VanManhPhan:20261203-02-create-word-families
-- preconditions onFail:MARK_RAN
-- precondition-sql-check expectedResult:0 SELECT COUNT(*) FROM information_schema.tables WHERE table_schema = DATABASE() AND LOWER(table_name) = 'word_families';
CREATE TABLE IF NOT EXISTS word_families (
    id INT AUTO_INCREMENT NOT NULL,
    root_word VARCHAR(45) NOT NULL,
    CONSTRAINT pk_word_family PRIMARY KEY (id),
    CONSTRAINT uq_word_family_root_word UNIQUE (root_word)
);

-- rollback DROP TABLE IF EXISTS word_families;