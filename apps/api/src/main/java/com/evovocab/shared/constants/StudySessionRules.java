package com.evovocab.shared.constants;

import java.math.BigDecimal;
import java.util.Map;

public final class StudySessionRules {

    public static final int CORRECT_SCORE_FACTOR = 5;
    public static final int INCORRECT_SCORE_FACTOR = -5;
    public static final int MAX_LEVEL = 5;
    public static final Map<Integer, Integer> MAX_ATTEMPTS_BY_LEVEL = Map.of(1, 7, 2, 7, 3, 8, 4, 12);
    public static final Map<String, BigDecimal> QUESTION_WEIGHTS = Map.of(
        "CLOZE_TO_WORD",
        new BigDecimal("0.5"),
        "MEANING_TO_WORD",
        new BigDecimal("0.5"),
        "AUDIO_TO_WORD",
        new BigDecimal("0.7"),
        "AUDIO_TO_MEANING",
        new BigDecimal("0.7")
    );

    private StudySessionRules() {}

    public static int levelForScore(BigDecimal score) {
        if (score.compareTo(new BigDecimal("40")) < 0) {
            return 1;
        }
        if (score.compareTo(new BigDecimal("60")) < 0) {
            return 2;
        }
        if (score.compareTo(new BigDecimal("75")) < 0) {
            return 3;
        }
        if (score.compareTo(new BigDecimal("90")) < 0) {
            return 4;
        }
        return MAX_LEVEL;
    }

    public static int lowerBoundForLevel(int level) {
        return switch (level) {
            case 1 -> 0;
            case 2 -> 40;
            case 3 -> 60;
            case 4 -> 75;
            case 5 -> 90;
            default -> throw new IllegalArgumentException("Invalid study level");
        };
    }

    public static long waitingMinutesForScore(BigDecimal score) {
        if (score.compareTo(BigDecimal.valueOf(100)) == 0) {
            return 2880;
        }
        if (score.compareTo(new BigDecimal("40")) < 0) {
            return 10;
        }
        if (score.compareTo(new BigDecimal("60")) < 0) {
            return 30;
        }
        if (score.compareTo(new BigDecimal("75")) < 0) {
            return 120;
        }
        if (score.compareTo(new BigDecimal("90")) < 0) {
            return 480;
        }
        return 1440;
    }
}
