package com.evovocab.auth.domain.exception;

import com.evovocab.shared.exceptions.AppException;
import org.springframework.http.HttpStatus;

public class InactiveAccountException extends AppException {

    public InactiveAccountException() {
        super(HttpStatus.FORBIDDEN, "Forbidden", "Tài khoản chưa xác minh email");
    }
}
