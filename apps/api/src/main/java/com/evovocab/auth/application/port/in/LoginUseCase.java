package com.evovocab.auth.application.port.in;

public interface LoginUseCase {
    String executeForEmail(LoginByEmailCommand command);
}
