-- liquibase formatted sql

-- changeset VanManhPhan:20261218-08-seed-demo-user context:dev
-- preconditions onFail:MARK_RAN
-- precondition-sql-check expectedResult:0 SELECT COUNT(*) FROM user_accounts WHERE email = 'demo@evovocab.local';
INSERT INTO user_accounts (
    id, email, password, status, provider, provider_id, created_at, updated_at, deleted_at
) VALUES (
    X'00000000000040008000000000000001',
    'demo@evovocab.local',
    '$2b$10$lmtMp9cyFt0n9cTRcbU3du7rLf95/B14yB0NBkmVim2fgXntFG2le',
    'ACTIVE',
    'EMAIL',
    NULL,
    CURRENT_TIMESTAMP(6),
    CURRENT_TIMESTAMP(6),
    NULL
);

INSERT INTO learner_profiles (
    account_id,
    full_name,
    english_variant,
    current_level,
    learning_goal,
    occupation,
    preferred_tone,
    interests,
    is_onboarding_completed,
    created_at,
    updated_at
) VALUES (
    X'00000000000040008000000000000001',
    'Nguyen Minh Anh',
    'en-US',
    'B1',
    'Giao tiếp tiếng Anh tự tin trong công việc',
    'Software engineer',
    'friendly',
    JSON_ARRAY('technology', 'travel', 'business'),
    TRUE,
    CURRENT_TIMESTAMP(6),
    CURRENT_TIMESTAMP(6)
);

-- rollback DELETE FROM learner_profiles WHERE account_id = X'00000000000040008000000000000001';
-- rollback DELETE FROM user_accounts WHERE id = X'00000000000040008000000000000001';
