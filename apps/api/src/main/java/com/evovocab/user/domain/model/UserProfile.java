package com.evovocab.user.domain.model;

import java.time.Instant;
import java.util.List;

public class UserProfile {

    private final UserAccountId accountId;
    private final String fullName;
    private final Instant createdAt;
    private final Instant updatedAt;
    private final String englishVariant;
    private final String currentLevel;
    private final String learningGoal;
    private final String occupation;
    private final String preferredTone;
    private final List<String> interests;
    private final boolean onboardingCompleted;

    public UserProfile(
        UserAccountId accountId,
        String fullName,
        Instant createdAt,
        Instant updatedAt,
        String englishVariant,
        String currentLevel,
        String learningGoal,
        String occupation,
        String preferredTone,
        List<String> interests,
        boolean onboardingCompleted
    ) {
        this.accountId = accountId;
        this.fullName = fullName;
        this.createdAt = createdAt;
        this.updatedAt = updatedAt;
        this.englishVariant = englishVariant;
        this.currentLevel = currentLevel;
        this.learningGoal = learningGoal;
        this.occupation = occupation;
        this.preferredTone = preferredTone;
        this.interests = interests == null ? null : List.copyOf(interests);
        this.onboardingCompleted = onboardingCompleted;
    }

    public UserAccountId getAccountId() {
        return accountId;
    }

    public String getFullName() {
        return fullName;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }

    public Instant getUpdatedAt() {
        return updatedAt;
    }

    public String getEnglishVariant() {
        return englishVariant;
    }

    public String getCurrentLevel() {
        return currentLevel;
    }

    public String getLearningGoal() {
        return learningGoal;
    }

    public String getOccupation() {
        return occupation;
    }

    public String getPreferredTone() {
        return preferredTone;
    }

    public List<String> getInterests() {
        return interests;
    }

    public boolean isOnboardingCompleted() {
        return onboardingCompleted;
    }
}
