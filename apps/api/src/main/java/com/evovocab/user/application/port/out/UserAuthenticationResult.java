package com.evovocab.user.application.port.out;

// thằng này được tạo ra vì UserResult như trong mô hình không có mật khẩu hash
public record UserAuthenticationResult(String email, String passwordHash, String status, String provider) {}
