package com.shiori.auth;

import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Primary;

/** Isolated database HTTP tests bypass the remote provider only at this test-only bean boundary. */
@TestConfiguration(proxyBeanMethods = false)
public class MemberTurnstileTestConfiguration {
    @Bean
    @Primary
    TurnstileVerifier isolatedTestVerifier() {
        return (token, action, ip) -> {
            if (token == null || token.isBlank() || token.startsWith("bad-")) {
                throw TurnstileException.rejected();
            }
        };
    }
}
