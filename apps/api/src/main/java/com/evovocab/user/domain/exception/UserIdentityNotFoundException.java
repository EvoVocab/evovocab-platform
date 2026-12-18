package com.evovocab.user.domain.exception;

import com.evovocab.shared.exceptions.AppException;
import org.springframework.http.HttpStatus;

public class UserIdentityNotFoundException extends AppException {

    public UserIdentityNotFoundException() {
        super(HttpStatus.UNAUTHORIZED, "Unauthorized", "Tài khoản không còn khả dụng.");
    }
}
