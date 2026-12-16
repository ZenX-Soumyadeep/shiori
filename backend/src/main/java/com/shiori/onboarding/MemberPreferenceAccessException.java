package com.shiori.onboarding;

public final class MemberPreferenceAccessException extends RuntimeException {
    public MemberPreferenceAccessException() {
        super("The active member account could not be confirmed.");
    }
}
