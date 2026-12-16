package com.shiori.auth;

import org.springframework.http.HttpStatus;

public final class TurnstileException extends RuntimeException {
    private final HttpStatus status;
    private final String code;

    private TurnstileException(HttpStatus status, String code, String message) {
        super(message);
        this.status = status;
        this.code = code;
    }

    public static TurnstileException rejected() {
        return new TurnstileException(HttpStatus.BAD_REQUEST, "BOT_CHECK_FAILED",
                "Complete the security check and try again.");
    }

    public static TurnstileException unavailable() {
        return new TurnstileException(HttpStatus.SERVICE_UNAVAILABLE, "BOT_CHECK_UNAVAILABLE",
                "Secure verification is temporarily unavailable.");
    }

    public HttpStatus status() { return status; }
    public String code() { return code; }
}
