package com.evovocab.user.infrastructure.adapter.in.web;

import com.evovocab.shared.dto.responses.ApiResponse;
import com.evovocab.user.application.port.in.GetUserUseCase;
import com.evovocab.user.infrastructure.adapter.in.web.dto.response.UserResponse;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import java.nio.file.attribute.UserPrincipalNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequiredArgsConstructor
@SecurityRequirement(name = "bearerAuth")
@PreAuthorize("isAuthenticated()")
public class UserController {

    private final GetUserUseCase getUserUseCase;

    @GetMapping("/v1/users/me")
    @ResponseStatus(HttpStatus.OK)
    public ApiResponse<UserResponse> getMe() {
        return ApiResponse.success(getUserUseCase.getMe(), "Lấy thông tin người dùng thành công");
    }
}
