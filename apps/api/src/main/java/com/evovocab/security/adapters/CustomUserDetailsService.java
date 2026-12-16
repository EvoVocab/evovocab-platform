package com.evovocab.security.adapters;

import com.evovocab.user.application.port.out.UserAuthenticationResult;
import com.evovocab.user.infrastructure.adapter.out.UserFacadeAdapter;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class CustomUserDetailsService implements UserDetailsService {

    private final UserFacadeAdapter userAdapter;

    @Override
    public CustomUserDetails loadUserByUsername(String email) {
        UserAuthenticationResult user = userAdapter.getUserByEmail(email);
        if (user == null) {
            throw new UsernameNotFoundException("User not found");
        }

        return new CustomUserDetails(user.email(), user.passwordHash());
    }
}
