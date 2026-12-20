package com.evovocab.security.filters;

import com.evovocab.security.adapters.ContextManager;
import com.evovocab.security.adapters.CustomUserDetails;
import com.evovocab.shared.providers.TokenProvider;
import com.evovocab.shared.utils.TokenUtils;
import io.jsonwebtoken.JwtException;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import lombok.NonNull;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.web.filter.OncePerRequestFilter;

@RequiredArgsConstructor
public class AuthTokenFilter extends OncePerRequestFilter {

    private final TokenProvider tokenProvider;
    private final ContextManager contextManager;
    private final UserDetailsService userDetailsService;

    private String parseJwt(HttpServletRequest request) {
        String headerAuth = request.getHeader("Authorization");

        return TokenUtils.extractTokenFromHeader(headerAuth);
    }

    @Override
    protected void doFilterInternal(
        @NonNull HttpServletRequest request,
        @NonNull HttpServletResponse response,
        @NonNull FilterChain filterChain
    ) throws JwtException, ServletException, IOException, UsernameNotFoundException {
        String token = parseJwt(request);

        if (token != null && tokenProvider.validateToken(token)) {
            String username = tokenProvider.extractTokenRequest(token).getSubject();

            CustomUserDetails userDetails = (CustomUserDetails) userDetailsService.loadUserByUsername(username);

            contextManager.setContextAsUser(userDetails, token);
        }

        filterChain.doFilter(request, response);
    }
}
