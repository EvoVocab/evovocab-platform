-- liquibase formatted sql

-- changeset VanManhPhan:20261219-10-create-session-words
-- preconditions onFail:MARK_RAN
-- precondition-sql-check expectedResult:0 SELECT COUNT(*) FROM information_schema.tables WHERE table_schema = DATABASE() AND LOWER(table_name) = 'session_words';
CREATE TABLE IF NOT EXISTS session_words (
    id BINARY(16) NOT NULL,
    notebook_entry_id BINARY(16) NOT NULL,
    study_session_id BINARY(16) NOT NULL,
    is_downgraded BOOLEAN NOT NULL DEFAULT FALSE,
    queue_order INT NOT NULL,
    chain_status VARCHAR(20) NOT NULL,
    first_try_correct BOOLEAN NOT NULL DEFAULT FALSE,
    chain_finished_at TIMESTAMP(6) NULL,
    CONSTRAINT pk_session_words PRIMARY KEY (id),
    CONSTRAINT fk_session_words_notebook_entries FOREIGN KEY (notebook_entry_id)
        REFERENCES notebook_entries (id),
    CONSTRAINT fk_session_words_study_sessions FOREIGN KEY (study_session_id)
        REFERENCES study_sessions (id)
        ON DELETE CASCADE
);

-- rollback DROP TABLE IF EXISTS session_words;
