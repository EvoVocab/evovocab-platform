package com.evovocab.user.application.service;

import com.evovocab.security.adapters.ContextManager;
import com.evovocab.security.adapters.CustomUserDetails;
import com.evovocab.user.application.port.in.GetUserUseCase;
import com.evovocab.user.application.port.out.UserAuthenticationResult;
import com.evovocab.user.domain.model.UserProfile;
import com.evovocab.user.domain.repository.UserAccountRepository;
import com.evovocab.user.infrastructure.adapter.in.web.dto.response.UserResponse;
import java.util.Optional;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class GetUserService implements GetUserUseCase {

    private final UserAccountRepository accountRepository;
    private final ContextManager contextManager;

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

    @Override
    public Optional<UUID> findAccountIdByEmail(String email) {
        return accountRepository.findByEmail(email).map((account) -> account.getId().getValue());
    }

    @Override
    public Optional<UserProfile> findProfileByEmail(String email) {
        return accountRepository.findByEmail(email).map((account) -> account.getProfile());
    }

    @Override
    public UserResponse getMe() {
        CustomUserDetails userDetails = contextManager.getCurrentUser();

        return accountRepository
            .findByEmail(userDetails.getUsername())
            .map((account) -> new UserResponse(account.getEmail(), account.getProfile().getFullName()))
            .orElse(null);
    }
}
