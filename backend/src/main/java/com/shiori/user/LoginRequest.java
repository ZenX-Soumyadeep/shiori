package com.shiori.user;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record LoginRequest(
        @NotBlank @Email @Size(max = 254) String email,
        @NotNull String password,
        @NotBlank @Size(max = 2048) String turnstileToken
) {
    /** Domain/test construction; HTTP requests must include a verified token. */
    public LoginRequest(String email, String password) {
        this(email, password, null);
    }
    @Override
    public String toString() {
        return "LoginRequest[REDACTED]";
    }
}
