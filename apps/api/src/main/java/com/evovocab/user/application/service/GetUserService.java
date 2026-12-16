package com.evovocab.user.application.service;

import com.evovocab.user.application.port.in.GetUserUseCase;
import com.evovocab.user.application.port.in.GetUserUseCase;
import com.evovocab.user.application.port.out.UserAuthenticationResult;
import com.evovocab.user.domain.repository.UserAccountRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class GetUserService implements GetUserUseCase {

    private final UserAccountRepository accountRepository;

    @Override
    public UserAuthenticationResult getUserByEmail(String email) {
        return accountRepository
            .findByEmail(email)
            .map((account) ->
                new UserAuthenticationResult(
                    account.getEmail(),
                    account.getPassword() == null ? null : account.getPassword().getHashedValue(),
                    account.getStatus().name(),
                    account.getProvider().name()
                )
            )
            .orElse(null);
    }
}
