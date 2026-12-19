-- liquibase formatted sql

-- changeset VanManhPhan:20261219-11-create-question-formats
-- preconditions onFail:MARK_RAN
-- precondition-sql-check expectedResult:0 SELECT COUNT(*) FROM information_schema.tables WHERE table_schema = DATABASE() AND LOWER(table_name) = 'question_formats';
CREATE TABLE IF NOT EXISTS question_formats (
    id INT AUTO_INCREMENT NOT NULL,
    format VARCHAR(50) NOT NULL,
    question_category VARCHAR(50) NOT NULL,
    weight DECIMAL(3, 2) NOT NULL,
    is_writing BOOLEAN NOT NULL DEFAULT FALSE,
    level_probability JSON NOT NULL,
    CONSTRAINT pk_question_formats PRIMARY KEY (id)
);

INSERT INTO question_formats (format, question_category, weight, is_writing, level_probability)
VALUES
    (
        'CLOZE_TO_WORD',
        'MULTIPLE_CHOICE',
        0.50,
        FALSE,
        '{"1": 0.25, "2": 0.20, "3": 0.15, "4": 0.10, "5": 0.05}'
    ),
    (
        'MEANING_TO_WORD',
        'MULTIPLE_CHOICE',
        0.50,
        FALSE,
        '{"1": 0.20, "2": 0.15, "3": 0.12, "4": 0.08, "5": 0.05}'
    ),
    (
        'AUDIO_TO_WORD',
        'MULTIPLE_CHOICE',
        0.70,
        FALSE,
        '{"1": 0.15, "2": 0.15, "3": 0.15, "4": 0.15, "5": 0.15}'
    ),
    (
        'AUDIO_TO_MEANING',
        'MULTIPLE_CHOICE',
        0.70,
        FALSE,
        '{"1": 0.15, "2": 0.12, "3": 0.10, "4": 0.07, "5": 0.05}'
    );

-- rollback DROP TABLE IF EXISTS question_formats;
