package com.evovocab.auth.application.port.in;

public record LoginByEmailCommand(String email, String password) {}
