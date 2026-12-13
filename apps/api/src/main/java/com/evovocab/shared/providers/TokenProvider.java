package com.evovocab.shared.providers;

import com.evovocab.shared.dto.requests.TokenRequest;
import org.springframework.security.core.userdetails.UserDetails;

public interface TokenProvider {
    String generateToken(UserDetails userDetails);

    boolean validateToken(String token);

    TokenRequest extractTokenRequestDto(String token);
}
