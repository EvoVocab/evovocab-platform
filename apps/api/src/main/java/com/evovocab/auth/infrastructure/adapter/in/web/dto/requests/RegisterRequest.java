package com.evovocab.auth.infrastructure.adapter.in.web.dto.requests;

import com.evovocab.auth.infrastructure.adapter.in.web.annotations.ValidRegisterRequest;
import com.evovocab.auth.infrastructure.adapter.in.web.deserializers.EmailDeserializer;
import com.evovocab.auth.infrastructure.adapter.in.web.deserializers.FullNameDeserializer;
import com.evovocab.shared.annotations.SkipNfcNormalization;
import com.fasterxml.jackson.databind.annotation.JsonDeserialize;

@ValidRegisterRequest
public record RegisterRequest(
    @JsonDeserialize(using = FullNameDeserializer.class) String fullName,

    @JsonDeserialize(using = EmailDeserializer.class) String email,

    @SkipNfcNormalization String password
) {}
