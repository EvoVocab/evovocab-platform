package com.evovocab.user.application.port.in;

import com.evovocab.user.application.port.out.UserAuthenticationResult;

public interface GetUserUseCase {
    UserAuthenticationResult getUserByEmail(String email);
}
