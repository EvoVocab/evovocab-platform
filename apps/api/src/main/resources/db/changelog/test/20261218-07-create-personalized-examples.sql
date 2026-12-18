-- liquibase formatted sql

-- changeset VanManhPhan:20261218-07-create-personalized-examples
-- preconditions onFail:MARK_RAN
-- precondition-sql-check expectedResult:0 SELECT COUNT(*) FROM information_schema.tables WHERE table_schema = DATABASE() AND LOWER(table_name) = 'personalized_examples';
CREATE TABLE IF NOT EXISTS personalized_examples (
    id BINARY(16) NOT NULL,
    notebook_entry_id BINARY(16) NOT NULL,
    example VARCHAR(200) NOT NULL,
    status VARCHAR(20) NOT NULL,
    created_at TIMESTAMP(6) NOT NULL,
    updated_at TIMESTAMP(6) NOT NULL,
    deleted_at TIMESTAMP(6) NULL,
    CONSTRAINT pk_personalized_examples PRIMARY KEY (id),
    CONSTRAINT fk_personalized_examples_notebook_entry FOREIGN KEY (notebook_entry_id)
        REFERENCES notebook_entries (id)
);

-- rollback DROP TABLE IF EXISTS personalized_examples;
