package com.shiori.auth;

import java.io.IOException;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.sql.SQLException;
import java.time.Duration;
import java.util.Map;
import java.util.UUID;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;

import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

@Service
public class TurnstileService implements TurnstileVerifier {
    static final URI SITEVERIFY = URI.create("https://challenges.cloudflare.com/turnstile/v0/siteverify");
    private static final Duration REQUEST_TIMEOUT = Duration.ofSeconds(4);
    private static final String OFFICIAL_DUMMY_TOKEN = "XXXX.DUMMY.TOKEN.XXXX";
    private static final String[] DUMMY_SECRETS = {
        "1x0000000000000000000000000000000AA",
        "2x0000000000000000000000000000000AA",
        "3x0000000000000000000000000000000AA"
    };

    private final HttpClient httpClient;
    private final ObjectMapper mapper;
    private final JdbcTemplate jdbc;
    private final String secret;
    private final String expectedHostname;
    private final boolean allowTestCredentials;

    @Autowired
    public TurnstileService(HttpClient httpClient, ObjectMapper mapper, JdbcTemplate jdbc,
            @Value("${shiori.turnstile.secret-key:}") String secret,
            @Value("${shiori.turnstile.expected-hostname:shiori.cinema-labs.workers.dev}") String expectedHostname,
            @Value("${shiori.turnstile.allow-test-credentials:false}") boolean allowTestCredentials) {
        this(httpClient, mapper, jdbc, secret, expectedHostname, allowTestCredentials, SITEVERIFY);
    }

    TurnstileService(HttpClient httpClient, ObjectMapper mapper, JdbcTemplate jdbc,
            String secret, String expectedHostname, boolean allowTestCredentials, URI siteverify) {
        this.httpClient = httpClient;
        this.mapper = mapper;
        this.jdbc = jdbc;
        this.secret = secret == null ? "" : secret.trim();
        this.expectedHostname = expectedHostname;
        this.allowTestCredentials = allowTestCredentials;
        this.siteverify = siteverify;
        if (this.secret.isBlank() || (isDummySecret(this.secret) && !allowTestCredentials)) {
            throw new IllegalStateException("Turnstile server verification is not configured safely.");
        }
    }

    private final URI siteverify;

    @Override
    public void verify(String token, String expectedAction, String remoteIp) {
        if (token == null || token.isBlank() || token.length() > 2048
                || !expectedAction.matches("register|login")) {
            throw TurnstileException.rejected();
        }

        Map<String, String> payload = remoteIp == null || remoteIp.isBlank() || "unknown".equals(remoteIp)
                ? Map.of("secret", secret, "response", token, "idempotency_key", UUID.randomUUID().toString())
                : Map.of("secret", secret, "response", token, "remoteip", remoteIp,
                        "idempotency_key", UUID.randomUUID().toString());
        final JsonNode result;
        try {
            String body = mapper.writeValueAsString(payload);
            HttpRequest request = HttpRequest.newBuilder(siteverify)
                    .timeout(REQUEST_TIMEOUT)
                    .header("Content-Type", "application/json")
                    .header("Accept", "application/json")
                    .POST(HttpRequest.BodyPublishers.ofString(body, StandardCharsets.UTF_8))
                    .build();
            HttpResponse<String> response = httpClient.send(request,
                    HttpResponse.BodyHandlers.ofString(StandardCharsets.UTF_8));
            if (response.statusCode() < 200 || response.statusCode() >= 300
                    || response.body().length() > 32_768) {
                throw TurnstileException.unavailable();
            }
            result = mapper.readTree(response.body());
        } catch (TurnstileException exception) {
            throw exception;
        } catch (InterruptedException exception) {
            Thread.currentThread().interrupt();
            throw TurnstileException.unavailable();
        } catch (IOException | RuntimeException exception) {
            throw TurnstileException.unavailable();
        }

        if (result == null || !result.path("success").asBoolean(false)) {
            throw TurnstileException.rejected();
        }
        boolean testCredential = allowTestCredentials && secret.equals(DUMMY_SECRETS[0]);
        boolean officialDummyPass = testCredential && OFFICIAL_DUMMY_TOKEN.equals(token);
        if (testCredential && !officialDummyPass) {
            throw TurnstileException.rejected();
        }
        if (!officialDummyPass && (!expectedHostname.equals(result.path("hostname").asString())
                || !expectedAction.equals(result.path("action").asString()))) {
            throw TurnstileException.rejected();
        }

        // Cloudflare's official always-pass test fixture deliberately returns the same
        // token for every challenge. It is safe only with the explicit dev/test secret;
        // its identity cannot be replay-protected without making every local attempt fail.
        // Production tokens, including any non-fixture token in test mode, remain one-use.
        if (officialDummyPass) return;

        String fingerprint = hmac("turnstile-token", token);
        try {
            jdbc.update("INSERT INTO member_auth_consumed_tokens(token_hash, consumed_at, expires_at) "
                    + "VALUES (?, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP + INTERVAL '10 minutes')",
                    fingerprint);
            jdbc.update("DELETE FROM member_auth_consumed_tokens WHERE expires_at < CURRENT_TIMESTAMP");
        } catch (DataIntegrityViolationException exception) {
            if (isUniqueViolation(exception)) throw TurnstileException.rejected();
            throw TurnstileException.unavailable();
        } catch (RuntimeException exception) {
            throw TurnstileException.unavailable();
        }
    }

    String hmac(String scope, String value) {
        try {
            var mac = javax.crypto.Mac.getInstance("HmacSHA256");
            mac.init(new javax.crypto.spec.SecretKeySpec(secret.getBytes(StandardCharsets.UTF_8), "HmacSHA256"));
            return java.util.HexFormat.of().formatHex(mac.doFinal((scope + "\0" + value).getBytes(StandardCharsets.UTF_8)));
        } catch (java.security.GeneralSecurityException exception) {
            throw new IllegalStateException("Authentication protection is unavailable.");
        }
    }

    static boolean isDummySecret(String value) {
        return java.util.Arrays.asList(DUMMY_SECRETS).contains(value);
    }

    private static boolean isUniqueViolation(Throwable exception) {
        for (Throwable cause = exception; cause != null; cause = cause.getCause()) {
            if (cause instanceof SQLException sql && "23505".equals(sql.getSQLState())) return true;
        }
        return false;
    }
}
