package com.evovocab.auth.infrastructure.adapter.in.web.dto.requests;

import com.evovocab.auth.infrastructure.adapter.in.web.deserializers.EmailDeserializer;
import com.fasterxml.jackson.databind.annotation.JsonDeserialize;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record LoginRequest(
    @JsonDeserialize(using = EmailDeserializer.class)
    @NotBlank(message = "Email không được để trống")
    @Email(message = "Email không hợp lệ")
    @Size(max = 255, message = "Email không hợp lệ")
    String email,

    @NotBlank(message = "Mật khẩu không được để trống") String password
) {}
