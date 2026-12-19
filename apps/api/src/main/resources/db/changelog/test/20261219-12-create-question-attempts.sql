-- liquibase formatted sql

-- changeset VanManhPhan:20261219-12-create-question-attempts
-- preconditions onFail:MARK_RAN
-- precondition-sql-check expectedResult:0 SELECT COUNT(*) FROM information_schema.tables WHERE table_schema = DATABASE() AND LOWER(table_name) = 'question_attempts';
CREATE TABLE IF NOT EXISTS question_attempts (
    id BINARY(16) NOT NULL,
    session_word_id BINARY(16) NOT NULL,
    notebook_entry_id BINARY(16) NOT NULL,
    question_format_id INT NOT NULL,
    downgrades_to_id BINARY(16) NULL,
    prompt_content TEXT NOT NULL,
    correct_answer TEXT NOT NULL,
    distractor JSON NULL,
    attempt_number INT NOT NULL,
    hint_mask VARCHAR(255) NULL,
    user_answer TEXT NULL,
    accuracy_rate DECIMAL(5, 2) NULL,
    queue_order INT NOT NULL,
    s_factor TINYINT NULL,
    p_before DECIMAL(5, 2) NULL,
    p_after DECIMAL(5, 2) NULL,
    answered_at TIMESTAMP(6) NULL,
    CONSTRAINT pk_question_attempts PRIMARY KEY (id),
    CONSTRAINT fk_question_attempts_session_words FOREIGN KEY (session_word_id)
        REFERENCES session_words (id)
        ON DELETE CASCADE,
    CONSTRAINT fk_question_attempts_notebook_entries FOREIGN KEY (notebook_entry_id)
        REFERENCES notebook_entries (id),
    CONSTRAINT fk_question_attempts_question_formats FOREIGN KEY (question_format_id)
        REFERENCES question_formats (id),
    CONSTRAINT fk_question_attempts_downgrades_to FOREIGN KEY (downgrades_to_id)
        REFERENCES question_attempts (id)
        ON DELETE SET NULL
);

-- rollback DROP TABLE IF EXISTS question_attempts;
