package com.evovocab.auth.infrastructure.adapter.in.web;

import com.evovocab.auth.application.port.in.LoginByEmailCommand;
import com.evovocab.auth.application.port.in.LoginUseCase;
import com.evovocab.auth.application.port.in.RegisterByEmailCommand;
import com.evovocab.auth.application.port.in.RegisterUseCase;
import com.evovocab.auth.infrastructure.adapter.in.web.dto.requests.LoginRequest;
import com.evovocab.auth.infrastructure.adapter.in.web.dto.requests.RegisterRequest;
import com.evovocab.auth.infrastructure.adapter.in.web.dto.responses.LoginResponse;
import com.evovocab.auth.infrastructure.adapter.in.web.dto.responses.RegisterResponse;
import com.evovocab.shared.dto.responses.ApiResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequiredArgsConstructor
public class AuthController {

    private final RegisterUseCase registerUseCase;
    private final LoginUseCase loginUseCase;

    @PostMapping("/v1/auth/register")
    public ResponseEntity<ApiResponse<RegisterResponse>> register(@Valid @RequestBody RegisterRequest request) {
        RegisterByEmailCommand command = new RegisterByEmailCommand(
            request.fullName(),
            request.email(),
            request.password()
        );

        String registeredEmail = registerUseCase.executeForEmail(command);
        RegisterResponse result = new RegisterResponse(registeredEmail);

        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.created(result, "Đăng ký thành công"));
    }

    @PostMapping("/v1/auth/login")
    public ResponseEntity<ApiResponse<LoginResponse>> login(@Valid @RequestBody LoginRequest request) {
        LoginByEmailCommand command = new LoginByEmailCommand(request.email(), request.password());
        String accessToken = loginUseCase.executeForEmail(command);
        LoginResponse result = new LoginResponse(accessToken);
        return ResponseEntity.ok(ApiResponse.success(result, "Đăng nhập thành công"));
    }
}
