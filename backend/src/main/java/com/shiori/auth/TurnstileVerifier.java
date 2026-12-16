package com.shiori.auth;

@FunctionalInterface
public interface TurnstileVerifier {
    void verify(String token, String expectedAction, String remoteIp);
}
