package com.evovocab.user.application.port.in;

import com.evovocab.user.application.port.out.UserAuthenticationResult;
import com.evovocab.user.domain.model.UserProfile;
import com.evovocab.user.infrastructure.adapter.in.web.dto.response.UserResponse;
import java.util.Optional;
import java.util.UUID;

public interface GetUserUseCase {
    UserAuthenticationResult getUserByEmail(String email);

    Optional<UUID> findAccountIdByEmail(String email);

    Optional<UserProfile> findProfileByEmail(String email);

    UserResponse getMe();
}
