package com.evovocab.auth.domain.exception;

import com.evovocab.shared.exceptions.AppException;
import org.springframework.http.HttpStatus;

public class InvalidEmailOrPasswordException extends AppException {

    public InvalidEmailOrPasswordException() {
        super(HttpStatus.UNAUTHORIZED, "Unauthorized", "Email hoặc mật khẩu không đúng. Vui lòng kiểm tra và thử lại.");
    }
}
