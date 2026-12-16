package com.evovocab.shared.dto.requests;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.util.List;

public record PersonalizedExampleRequest(
    @NotBlank String word,
    @NotBlank String currentLevel,
    @NotBlank String learningGoal,
    @NotBlank String occupation,
    @NotBlank String preferredTone,
    @NotNull List<@NotBlank String> interests
) {}
