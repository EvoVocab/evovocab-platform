package com.evovocab.auth.application.service;

import com.evovocab.auth.application.port.in.LoginByEmailCommand;
import com.evovocab.auth.application.port.in.LoginUseCase;
import com.evovocab.auth.domain.exception.GoogleLinkedAccountException;
import com.evovocab.auth.domain.exception.InactiveAccountException;
import com.evovocab.auth.domain.exception.InvalidEmailOrPasswordException;
import com.evovocab.security.adapters.ContextManager;
import com.evovocab.security.adapters.CustomUserDetails;
import com.evovocab.shared.providers.TokenProvider;
import com.evovocab.user.application.port.out.UserAuthenticationResult;
import com.evovocab.user.application.port.out.UserFacadePort;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class LoginByEmailService implements LoginUseCase {

    private final UserFacadePort userFacadePort;
    private final TokenProvider tokenProvider;
    private final UserDetailsService userDetailsService;
    private final AuthenticationManager authenticationManager;
    private final ContextManager adapter;

    @Override
    public final String executeForEmail(LoginByEmailCommand command) {
        UserAuthenticationResult user = userFacadePort.getUserByEmail(command.email());

        if (user == null) {
            throw new InvalidEmailOrPasswordException();
        }

        if ("GOOGLE".equals(user.provider())) {
            throw new GoogleLinkedAccountException();
        }

        authenticationManager.authenticate(
            new UsernamePasswordAuthenticationToken(command.email(), command.password())
        );

        if ("INACTIVE".equals(user.status())) {
            throw new InactiveAccountException();
        }

        CustomUserDetails userDetails = (CustomUserDetails) userDetailsService.loadUserByUsername(user.email());
        String acccessToken = tokenProvider.generateToken(userDetails);

        adapter.setContextAsUser(userDetails, acccessToken);

        return acccessToken;
    }
}
