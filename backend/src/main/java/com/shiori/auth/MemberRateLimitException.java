package com.shiori.auth;

public final class MemberRateLimitException extends RuntimeException {
    private final long retryAfterSeconds;

    public MemberRateLimitException(long retryAfterSeconds) {
        super("Member authentication is temporarily rate limited.");
        this.retryAfterSeconds = Math.max(1, retryAfterSeconds);
    }

    public long retryAfterSeconds() { return retryAfterSeconds; }
}
