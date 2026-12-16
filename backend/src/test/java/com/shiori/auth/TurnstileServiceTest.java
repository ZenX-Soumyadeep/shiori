package com.shiori.auth;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

import com.sun.net.httpserver.HttpServer;
import java.net.InetSocketAddress;
import java.net.URI;
import java.net.http.HttpClient;
import java.util.concurrent.atomic.AtomicReference;
import java.util.concurrent.atomic.AtomicInteger;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.mock.web.MockHttpServletRequest;
import tools.jackson.databind.ObjectMapper;

class TurnstileServiceTest {
    private HttpServer server;
    private JdbcTemplate jdbc;
    private AtomicReference<String> response;
    private AtomicInteger responseStatus;
    private TurnstileService service;

    @BeforeEach
    void startProviderFixture() throws Exception {
        response = new AtomicReference<>();
        responseStatus = new AtomicInteger(200);
        server = HttpServer.create(new InetSocketAddress("127.0.0.1", 0), 0);
        server.createContext("/siteverify", exchange -> {
            exchange.getRequestBody().readAllBytes();
            byte[] body = response.get().getBytes(java.nio.charset.StandardCharsets.UTF_8);
            exchange.getResponseHeaders().set("Content-Type", "application/json");
            exchange.sendResponseHeaders(responseStatus.get(), body.length);
            exchange.getResponseBody().write(body);
            exchange.close();
        });
        server.start();
        jdbc = mock(JdbcTemplate.class);
        service = new TurnstileService(HttpClient.newBuilder().build(), new ObjectMapper(), jdbc,
                "private-test-secret", "shiori.cinema-labs.workers.dev", false,
                URI.create("http://127.0.0.1:" + server.getAddress().getPort() + "/siteverify"));
    }

    @AfterEach void stopProviderFixture() { server.stop(0); }

    @Test
    void acceptsOnlySuccessfulExpectedProductionHostnameAndAction() {
        response.set("{\"success\":true,\"hostname\":\"shiori.cinema-labs.workers.dev\",\"action\":\"register\"}");
        assertDoesNotThrow(() -> service.verify("fresh-token", "register", "127.0.0.1"));
        verify(jdbc).update(contains("INSERT INTO member_auth_consumed_tokens"), anyString());
    }

    @Test
    void rejectsProviderInvalidExpiredAndReplayedTokens() {
        response.set("{\"success\":false,\"error-codes\":[\"timeout-or-duplicate\"]}");
        assertThrows(TurnstileException.class, () -> service.verify("expired", "login", "127.0.0.1"));
        response.set("{\"success\":true,\"hostname\":\"shiori.cinema-labs.workers.dev\",\"action\":\"login\"}");
        when(jdbc.update(contains("INSERT INTO member_auth_consumed_tokens"), anyString()))
                .thenThrow(new DuplicateKeyException("duplicate token fingerprint"));
        assertThrows(TurnstileException.class, () -> service.verify("replay", "login", "127.0.0.1"));
    }

    @Test
    void rejectsMissingTokensWithoutCallingTheProvider() {
        assertThrows(TurnstileException.class, () -> service.verify(" ", "login", null));
        verifyNoInteractions(jdbc);
    }

    @Test
    void rejectsWrongHostnameAndAction() {
        response.set("{\"success\":true,\"hostname\":\"attacker.example\",\"action\":\"login\"}");
        assertThrows(TurnstileException.class, () -> service.verify("bad-host", "login", null));
        response.set("{\"success\":true,\"hostname\":\"shiori.cinema-labs.workers.dev\",\"action\":\"register\"}");
        assertThrows(TurnstileException.class, () -> service.verify("bad-action", "login", null));
    }

    @Test
    void failsClosedForProviderErrorsAndProductionDummyCredentials() {
        response.set("{\"success\":false}");
        assertThrows(TurnstileException.class, () -> service.verify("invalid", "login", null));
        assertThrows(IllegalStateException.class, () -> new TurnstileService(HttpClient.newHttpClient(),
                new ObjectMapper(), jdbc, "", "shiori.cinema-labs.workers.dev", false,
                URI.create("http://127.0.0.1/")));
        assertThrows(IllegalStateException.class, () -> new TurnstileService(HttpClient.newHttpClient(),
                new ObjectMapper(), jdbc, "1x0000000000000000000000000000000AA",
                "shiori.cinema-labs.workers.dev", false, URI.create("http://127.0.0.1/")));
    }

    @Test
    void acceptsCloudflareOfficialPassFixtureOnlyWhenTestCredentialsAreExplicitlyAllowed() {
        TurnstileService local = new TurnstileService(HttpClient.newHttpClient(), new ObjectMapper(), jdbc,
                "1x0000000000000000000000000000000AA", "shiori.cinema-labs.workers.dev", true,
                URI.create("http://127.0.0.1:" + server.getAddress().getPort() + "/siteverify"));
        response.set("{\"success\":true,\"hostname\":\"example.com\"}");
        assertDoesNotThrow(() -> local.verify("XXXX.DUMMY.TOKEN.XXXX", "login", null));
        assertDoesNotThrow(() -> local.verify("XXXX.DUMMY.TOKEN.XXXX", "register", null));
        verifyNoInteractions(jdbc);
    }

    @Test
    void dummySecretCannotBeUsedToSkipProductionReplayProtectionForOtherTokens() {
        TurnstileService local = new TurnstileService(HttpClient.newHttpClient(), new ObjectMapper(), jdbc,
                "1x0000000000000000000000000000000AA", "shiori.cinema-labs.workers.dev", true,
                URI.create("http://127.0.0.1:" + server.getAddress().getPort() + "/siteverify"));
        response.set("{\"success\":true,\"hostname\":\"example.com\"}");
        assertThrows(TurnstileException.class, () -> local.verify("other-token", "login", null));
        verifyNoInteractions(jdbc);
    }

    @Test
    void failsClosedWhenSiteverifyProviderReturnsAnError() {
        responseStatus.set(503);
        response.set("{}");
        TurnstileException failure = assertThrows(TurnstileException.class,
                () -> service.verify("provider-error", "login", null));
        assertEquals("BOT_CHECK_UNAVAILABLE", failure.code());
    }

    @Test
    void trustsOnlyConfiguredLiteralCloudflareAddressAndNeverForwardedFor() {
        MemberAbusePreventionService limiter = new MemberAbusePreventionService(jdbc, service, "CF-Connecting-IP");
        MockHttpServletRequest request = new MockHttpServletRequest();
        request.setRemoteAddr("127.0.0.1");
        request.addHeader("X-Forwarded-For", "198.51.100.50");
        request.addHeader("CF-Connecting-IP", "203.0.113.8");
        assertEquals("203.0.113.8", limiter.clientIp(request));
        MockHttpServletRequest direct = new MockHttpServletRequest();
        direct.setRemoteAddr("127.0.0.1");
        direct.addHeader("X-Forwarded-For", "198.51.100.50");
        assertEquals("127.0.0.1", limiter.clientIp(direct));
    }
}
