package com.evovocab.user.infrastructure.adapter.out;

import com.evovocab.user.application.port.in.CreateUserAccountUseCase;
import com.evovocab.user.application.port.in.CreateUserByEmailCommand;
import com.evovocab.user.application.port.in.GetUserUseCase;
import com.evovocab.user.application.port.out.CreateUserByEmailData;
import com.evovocab.user.application.port.out.UserAuthenticationResult;
import com.evovocab.user.application.port.out.UserFacadePort;
import com.evovocab.user.application.port.out.UserResult;
import com.evovocab.user.domain.model.UserProfile;
import java.util.Optional;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class UserFacadeAdapter implements UserFacadePort {

    private final CreateUserAccountUseCase createUserAccountUseCase;
    private final GetUserUseCase getUserUseCase;

    @Override
    public UserResult createUserAccountByEmail(CreateUserByEmailData data) {
        String fullName = data.fullName();
        String accountEmail = data.email();
        String accountPassword = data.password();
        CreateUserByEmailCommand command = new CreateUserByEmailCommand(fullName, accountEmail, accountPassword);
        return createUserAccountUseCase.executeForEmail(command);
    }

    @Override
    public UserAuthenticationResult getUserByEmail(String email) {
        return getUserUseCase.getUserByEmail(email);
    }

    @Override
    public Optional<UUID> findAccountIdByEmail(String email) {
        return getUserUseCase.findAccountIdByEmail(email);
    }

    @Override
    public Optional<UserProfile> findProfileByEmail(String email) {
        return getUserUseCase.findProfileByEmail(email);
    }
}
