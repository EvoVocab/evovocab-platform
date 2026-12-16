package com.evovocab.user.application.port.in;

import com.evovocab.user.application.port.out.UserAuthenticationResult;
import com.evovocab.user.infrastructure.adapter.in.web.dto.response.UserResponse;

public interface GetUserUseCase {
    UserAuthenticationResult getUserByEmail(String email);

    UserResponse getMe();
}
