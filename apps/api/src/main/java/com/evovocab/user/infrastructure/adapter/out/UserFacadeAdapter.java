package com.evovocab.user.infrastructure.adapter.out;

import com.evovocab.user.application.port.in.CreateUserAccountUseCase;
import com.evovocab.user.application.port.in.CreateUserByEmailCommand;
import com.evovocab.user.application.port.in.GetUserByEmailUseCase;
import com.evovocab.user.application.port.out.CreateUserByEmailData;
import com.evovocab.user.application.port.out.UserAuthenticationResult;
import com.evovocab.user.application.port.out.UserFacadePort;
import com.evovocab.user.application.port.out.UserResult;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class UserFacadeAdapter implements UserFacadePort {

    private final CreateUserAccountUseCase createUserAccountUseCase;
    private final GetUserByEmailUseCase getUserByEmailUseCase;

    @Override
    public UserResult createUserAccountByEmail(CreateUserByEmailData data) {
        String fullName = data.fullName();
        String accountEmail = data.email();
        String accountPassword = data.password();
        CreateUserByEmailCommand command = new CreateUserByEmailCommand(fullName, accountEmail, accountPassword);
        return createUserAccountUseCase.executeForEmail(command);
    }

    @Override
    public UserAuthenticationResult getUser(String email) {
        return getUserByEmailUseCase.getUser(email);
    }
}
