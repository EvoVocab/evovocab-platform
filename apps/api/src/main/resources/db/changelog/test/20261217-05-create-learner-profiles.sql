-- liquibase formatted sql

-- changeset VanManhPhan:20261217-05-create-learner-profiles
-- preconditions onFail:MARK_RAN
-- precondition-sql-check expectedResult:0 SELECT COUNT(*) FROM information_schema.tables WHERE LOWER(table_name) = 'learner_profiles';
CREATE TABLE learner_profiles (
    account_id BINARY(16) NOT NULL,
    full_name VARCHAR(255) NOT NULL,
    english_variant VARCHAR(50) NULL,
    current_level VARCHAR(50) NULL,
    learning_goal VARCHAR(255) NULL,
    occupation VARCHAR(100) NULL,
    preferred_tone VARCHAR(100) NULL,
    interests JSON NULL,
    is_onboarding_completed BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    updated_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    CONSTRAINT pk_learner_profiles PRIMARY KEY (account_id),
    CONSTRAINT fk_learner_profiles_user_accounts FOREIGN KEY (account_id)
        REFERENCES user_accounts (id)
        ON DELETE CASCADE
);
-- rollback DROP TABLE IF EXISTS learner_profiles;
