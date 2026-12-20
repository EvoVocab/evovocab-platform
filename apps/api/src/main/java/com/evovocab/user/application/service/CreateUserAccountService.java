package com.evovocab.user.application.service;

import com.evovocab.user.application.port.in.CreateUserAccountUseCase;
import com.evovocab.user.application.port.in.CreateUserByEmailCommand;
import com.evovocab.user.application.port.out.UserResult;
import com.evovocab.user.domain.exception.EmailAlreadyExistsException;
import com.evovocab.user.domain.model.Password;
import com.evovocab.user.domain.model.UserAccount;
import com.evovocab.user.domain.model.UserAccountId;
import com.evovocab.user.domain.model.UserAccountProvider;
import com.evovocab.user.domain.model.UserAccountStatus;
import com.evovocab.user.domain.model.UserProfile;
import com.evovocab.user.domain.repository.UserAccountRepository;
import java.time.Instant;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class CreateUserAccountService implements CreateUserAccountUseCase {

    private final UserAccountRepository accountRepository;

    @Override
    @Transactional
    public UserResult executeForEmail(CreateUserByEmailCommand command) {
        String email = command.email();

        if (accountRepository.existsByEmail(email)) {
            throw new EmailAlreadyExistsException();
        }

        UserAccountId id = UserAccountId.generate();
        Instant now = Instant.now();
        Password password = Password.fromHash(command.password());
        UserProfile profile = new UserProfile(
            id,
            command.fullName(),
            now,
            now,
            null,
            null,
            null,
            null,
            null,
            null,
            false
        );
        UserAccount account = new UserAccount(
            id,
            email,
            password,
            UserAccountStatus.ACTIVE,
            UserAccountProvider.EMAIL,
            null,
            now,
            now,
            null,
            profile
        );

        UserAccount savedUserAccount = accountRepository.save(account);

        return new UserResult(
            savedUserAccount.getId().getValue(),
            savedUserAccount.getEmail(),
            savedUserAccount.getProvider().name(),
            savedUserAccount.getStatus().name(),
            savedUserAccount.getCreatedAt(),
            savedUserAccount.getUpdatedAt(),
            savedUserAccount.getDeletedAt()
        );
    }
}
