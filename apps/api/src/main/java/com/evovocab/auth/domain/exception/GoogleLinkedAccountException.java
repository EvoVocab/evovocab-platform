package com.evovocab.auth.domain.exception;

import com.evovocab.shared.exceptions.AppException;
import org.springframework.http.HttpStatus;

public class GoogleLinkedAccountException extends AppException {

    public GoogleLinkedAccountException() {
        super(HttpStatus.BAD_REQUEST, "Bad Request", "Tài khoản này liên kết với Google");
    }
}
