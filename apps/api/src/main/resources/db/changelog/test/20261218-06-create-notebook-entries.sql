-- liquibase formatted sql

-- changeset VanManhPhan:20261218-06-create-notebook-entries
-- preconditions onFail:MARK_RAN
-- precondition-sql-check expectedResult:0 SELECT COUNT(*) FROM information_schema.tables WHERE table_schema = DATABASE() AND LOWER(table_name) = 'notebook_entries';
CREATE TABLE IF NOT EXISTS notebook_entries (
    id BINARY(16) NOT NULL,
    account_id BINARY(16) NOT NULL,
    vocabulary_id INT NOT NULL,
    status VARCHAR(20) NOT NULL,
    proficiency_score DECIMAL(5, 2) NOT NULL DEFAULT 0,
    current_level INT NOT NULL DEFAULT 1,
    highest_level_reached INT NOT NULL DEFAULT 1,
    level_counter JSON NOT NULL,
    is_ready BOOLEAN NOT NULL DEFAULT TRUE,
    due_at TIMESTAMP(6) NOT NULL,
    created_at TIMESTAMP(6) NOT NULL,
    updated_at TIMESTAMP(6) NOT NULL,
    deleted_at TIMESTAMP(6) NULL,
    CONSTRAINT pk_notebook_entries PRIMARY KEY (id),
    CONSTRAINT fk_notebook_entries_account FOREIGN KEY (account_id)
        REFERENCES user_accounts (id),
    CONSTRAINT fk_notebook_entries_vocabulary FOREIGN KEY (vocabulary_id)
        REFERENCES vocabularies (id),
    CONSTRAINT chk_notebook_entries_proficiency_score CHECK (proficiency_score BETWEEN 0 AND 100),
    CONSTRAINT chk_notebook_entries_current_level CHECK (current_level BETWEEN 1 AND 5),
    CONSTRAINT chk_notebook_entries_highest_level CHECK (highest_level_reached BETWEEN current_level AND 5)
);

-- rollback DROP TABLE IF EXISTS notebook_entries;
