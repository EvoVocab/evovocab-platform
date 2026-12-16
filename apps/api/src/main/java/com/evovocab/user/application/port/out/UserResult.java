package com.evovocab.user.application.port.out;

import java.time.Instant;
import java.util.UUID;

public record UserResult(
    UUID id,
    String email,
    String provider,
    String status,
    Instant createdAt,
    Instant updatedAt,
    Instant deletedAt
) {}
