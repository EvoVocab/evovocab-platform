package com.evovocab.user.application.port.out;

import java.util.Optional;
import java.util.UUID;

public interface UserFacadePort {
    UserResult createUserAccountByEmail(CreateUserByEmailData data);

    UserAuthenticationResult getUserByEmail(String email);

    Optional<UUID> findAccountIdByEmail(String email);
}
