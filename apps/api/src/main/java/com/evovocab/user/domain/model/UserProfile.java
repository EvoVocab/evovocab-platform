package com.evovocab.user.domain.model;

import java.time.Instant;
import java.util.List;

public class UserProfile {

    private final UserAccountId accountId;
    private String fullName;
    private final Instant createdAt;
    private Instant updatedAt;
    private String englishVariant;
    private String currentLevel;
    private String learningGoal;
    private String occupation;
    private String preferredTone;
    private List<String> interests;
    private boolean onboardingCompleted;

    public UserProfile(UserAccountId accountId, String fullName, Instant createdAt, Instant updatedAt) {
        this.accountId = accountId;
        this.fullName = fullName;
        this.createdAt = createdAt;
        this.updatedAt = updatedAt;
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

    public void setEnglishVariant(String value) {
        englishVariant = value;
    }

    public void setCurrentLevel(String value) {
        currentLevel = value;
    }

    public void setLearningGoal(String value) {
        learningGoal = value;
    }

    public void setOccupation(String value) {
        occupation = value;
    }

    public void setPreferredTone(String value) {
        preferredTone = value;
    }

    public void setInterests(List<String> value) {
        interests = value;
    }

    public void setOnboardingCompleted(boolean value) {
        onboardingCompleted = value;
    }
}
