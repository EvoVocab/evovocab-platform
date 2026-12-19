-- liquibase formatted sql

-- changeset VanManhPhan:20261219-09-create-study-sessions
-- preconditions onFail:MARK_RAN
-- precondition-sql-check expectedResult:0 SELECT COUNT(*) FROM information_schema.tables WHERE table_schema = DATABASE() AND LOWER(table_name) = 'study_sessions';
CREATE TABLE IF NOT EXISTS study_sessions (
    id BINARY(16) NOT NULL,
    account_id BINARY(16) NOT NULL,
    target_size INT NOT NULL,
    actual_size INT NOT NULL DEFAULT 0,
    status VARCHAR(20) NOT NULL,
    continue_index BINARY(16) NULL,
    completed_at TIMESTAMP(6) NULL,
    paused_at TIMESTAMP(6) NULL,
    created_at TIMESTAMP(6) NOT NULL,
    updated_at TIMESTAMP(6) NOT NULL,
    deleted_at TIMESTAMP(6) NULL,
    CONSTRAINT pk_study_sessions PRIMARY KEY (id),
    CONSTRAINT fk_study_sessions_user_accounts FOREIGN KEY (account_id)
        REFERENCES user_accounts (id)
        ON DELETE CASCADE
);

-- rollback DROP TABLE IF EXISTS study_sessions;
