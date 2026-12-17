package com.shiori.user;

import static org.junit.jupiter.api.Assertions.*;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.time.OffsetDateTime;
import java.util.List;
import java.util.Map;
import java.util.concurrent.Callable;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.ExecutionException;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.TimeoutException;
import java.util.concurrent.locks.LockSupport;

import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.AfterAll;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.condition.EnabledIfSystemProperty;
import org.springframework.boot.WebApplicationType;
import org.springframework.boot.builder.SpringApplicationBuilder;
import org.springframework.context.ConfigurableApplicationContext;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.support.TransactionTemplate;

import com.shiori.ShioriApplication;
import com.shiori.onboarding.MemberPreferenceAccessException;
import com.shiori.onboarding.MemberPreferences;
import com.shiori.onboarding.MemberPreferencesService;
import com.shiori.onboarding.MemberPreferencesSnapshot;
import tools.jackson.databind.ObjectMapper;

/** PostgreSQL mapping and transaction checks; enabled only for a named disposable loopback database. */
@EnabledIfSystemProperty(named = "member.test.jdbc", matches = ".+")
class MemberPersistencePostgresTest {

    private static ConfigurableApplicationContext context;
    private static UserService userService;
    private static UserRepository users;
    private static JdbcTemplate jdbc;
    private static PasswordEncoder passwordEncoder;
    private static com.shiori.auth.MemberAbusePreventionService abusePrevention;
    private static URI baseUri;

    @BeforeAll
    static void startIsolatedApplication() {
        String url = System.getProperty("member.test.jdbc");
        assertTrue(Boolean.getBoolean("member.test.disposable"),
                "Explicit disposable-database acknowledgement required");
        assertTrue(url.matches("jdbc:postgresql://127\\.0\\.0\\.1:[0-9]+/member_test"),
                "Only the named loopback member_test database is allowed");

        context = new SpringApplicationBuilder(ShioriApplication.class, com.shiori.auth.MemberTurnstileTestConfiguration.class)
                .web(WebApplicationType.SERVLET)
                .run(
                        "--server.address=127.0.0.1",
                        "--server.port=0",
                        "--spring.datasource.url=" + url,
                        "--spring.datasource.username=postgres",
                        "--spring.datasource.password=",
                        "--spring.flyway.enabled=true",
                        "--spring.flyway.url=" + url,
                        "--spring.flyway.user=postgres",
                        "--spring.flyway.password=",
                        "--spring.jpa.hibernate.ddl-auto=none",
                        "--spring.jpa.show-sql=false",
                        "--spring.jpa.open-in-view=false",
                        "--server.servlet.session.cookie.secure=false",
                        "--server.servlet.session.cookie.same-site=lax",
                        "--shiori.security.cookies.secure=false",
                        "--shiori.security.cors.allowed-origins=http://127.0.0.1:5173",
                        "--shiori.member.terms.enabled=true",
                        "--shiori.member.terms.version=member-test-terms-v1",
                        "--shiori.member.terms.content=Isolated test-only terms fixture.",
                        "--shiori.member.terms.development-fixture=true",
                        "--shiori.turnstile.secret-key=1x0000000000000000000000000000000AA",
                        "--shiori.turnstile.allow-test-credentials=true",
                        "--shiori.admin.enabled=true",
                        "--shiori.admin.totp-key=AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=");

        userService = context.getBean(UserService.class);
        users = context.getBean(UserRepository.class);
        jdbc = context.getBean(JdbcTemplate.class);
        passwordEncoder = context.getBean(PasswordEncoder.class);
        abusePrevention = context.getBean(com.shiori.auth.MemberAbusePreventionService.class);
        int port = Integer.parseInt(context.getEnvironment().getRequiredProperty("local.server.port"));
        baseUri = URI.create("http://127.0.0.1:" + port);
        assertEquals("member_test",
                jdbc.queryForObject("SELECT current_database()", String.class));
        assertEquals(List.of(1, 2, 3, 4, 5, 6, 7), jdbc.queryForList(
                "SELECT version::integer FROM flyway_schema_history WHERE success ORDER BY installed_rank",
                Integer.class));
    }

    @BeforeEach
    void clearOnlyTheNamedDisposableDatabase() {
        assertEquals("member_test",
                jdbc.queryForObject("SELECT current_database()", String.class));
        jdbc.execute("TRUNCATE member_auth_consumed_tokens, member_auth_rate_limits, "
                + "member_terms_acceptance, users RESTART IDENTITY CASCADE");
    }

    @AfterAll
    static void closeApplication() {
        if (context != null) {
            context.close();
        }
    }

    @Test
    void persistsGeneratedIdentityNormalizedEmailNameHashTermsAndDefaultOnboarding() {
        String plainPassword = "member-local-test-passphrase";
        User created = userService.registerMember(new MemberRegistrationRequest(
                "  Example Member  ", "  Member@Example.Test  ", plainPassword, true,
                "member-test-terms-v1"));

        assertNotNull(created.getId());
        assertTrue(created.getId() > 0);
        assertNull(created.getUsername());

        User persisted = users.findById(created.getId()).orElseThrow();
        assertEquals("Example Member", persisted.getFullName());
        assertEquals("member@example.test", persisted.getEmail());
        assertTrue(persisted.getPasswordHash().startsWith("$2"));
        assertTrue(passwordEncoder.matches(plainPassword, persisted.getPasswordHash()));
        assertFalse(persisted.isEmailVerified());
        assertFalse(persisted.isOnboardingComplete());

        assertEquals("member-test-terms-v1", jdbc.queryForObject(
                "SELECT terms_version FROM member_terms_acceptance WHERE user_id = ?",
                String.class, persisted.getId()));
        assertNotNull(jdbc.queryForObject(
                "SELECT accepted_at FROM member_terms_acceptance WHERE user_id = ?",
                java.time.OffsetDateTime.class, persisted.getId()));
    }

    @Test
    void preservesLegacyUsernamePasswordHashAndOnboardingState() {
        String hash = passwordEncoder.encode("existing-account-hash-fixture");
        jdbc.update("""
                INSERT INTO users (username, full_name, email, password_hash, role,
                                   status, onboarding_complete)
                VALUES (?, ?, ?, ?, 'USER', 'ACTIVE', TRUE)
                """, "legacy-member", "Legacy Member", "legacy@example.test", hash);
        Long id = jdbc.queryForObject(
                "SELECT id FROM users WHERE username = ?", Long.class, "legacy-member");

        User loaded = users.findById(id).orElseThrow();
        assertEquals("legacy-member", loaded.getUsername());
        assertEquals(hash, loaded.getPasswordHash());
        assertTrue(passwordEncoder.matches("existing-account-hash-fixture", loaded.getPasswordHash()));
        assertTrue(loaded.isOnboardingComplete());
        assertEquals("Legacy Member", loaded.getFullName());
    }

    @Test
    void normalizedEmailIndexRejectsCaseAndWhitespaceVariants() {
        jdbc.update("""
                INSERT INTO users (username, email, password_hash, role, status)
                VALUES (?, ?, ?, 'USER', 'ACTIVE')
                """, "legacy-email", "Existing@Example.Test", "preserved-hash");

        assertThrows(DataIntegrityViolationException.class, () -> jdbc.update("""
                INSERT INTO users (username, email, password_hash, role, status)
                VALUES (?, ?, ?, 'USER', 'ACTIVE')
                """, "another-user", " existing@example.test ", "another-hash"));
        assertEquals(1, jdbc.queryForObject("SELECT count(*) FROM users", Integer.class));
    }

    @Test
    void termsInsertFailureRollsBackAccountCreation() {
        jdbc.execute("""
                CREATE FUNCTION fail_member_terms_acceptance_test() RETURNS trigger AS $$
                BEGIN RAISE EXCEPTION 'isolated terms rollback probe'; END;
                $$ LANGUAGE plpgsql
                """);
        jdbc.execute("""
                CREATE TRIGGER fail_member_terms_acceptance_test
                BEFORE INSERT ON member_terms_acceptance
                FOR EACH ROW EXECUTE FUNCTION fail_member_terms_acceptance_test()
                """);

        try {
            assertThrows(RuntimeException.class, () -> userService.registerMember(
                    new MemberRegistrationRequest(
                            "Rollback Member", "rollback@example.test",
                            "member-local-test-passphrase", true,
                            "member-test-terms-v1")));
            assertFalse(users.existsByEmail("rollback@example.test"));
            assertEquals(0, jdbc.queryForObject(
                    "SELECT count(*) FROM member_terms_acceptance", Integer.class));
        } finally {
            jdbc.execute("DROP TRIGGER IF EXISTS fail_member_terms_acceptance_test ON member_terms_acceptance");
            jdbc.execute("DROP FUNCTION IF EXISTS fail_member_terms_acceptance_test()");
        }
    }

    @Test
    void concurrentNormalizedDuplicateRegistrationsCreateOnlyOneAccount() throws Exception {
        var request = new MemberRegistrationRequest(
                "Concurrent Member", "race@example.test",
                "member-local-test-passphrase", true, "member-test-terms-v1");
        var ready = new java.util.concurrent.CountDownLatch(2);
        var start = new java.util.concurrent.CountDownLatch(1);
        try (var executor = Executors.newVirtualThreadPerTaskExecutor()) {
            Callable<Boolean> registration = () -> {
                ready.countDown();
                start.await();
                try {
                    userService.registerMember(request);
                    return true;
                } catch (UserAlreadyExistsException expected) {
                    return false;
                }
            };
            var first = executor.submit(registration);
            var second = executor.submit(registration);
            ready.await();
            start.countDown();
            int created = 0;
            if (first.get()) created++;
            if (second.get()) created++;
            assertEquals(1, created);
        }
        assertEquals(1, jdbc.queryForObject("SELECT count(*) FROM users WHERE lower(btrim(email))='race@example.test'", Integer.class));
        assertEquals(1, jdbc.queryForObject("SELECT count(*) FROM member_terms_acceptance", Integer.class));
    }

    @Test
    void registrationLoginSessionAndLogoutWorkOverIndependentHttpRequests() throws Exception {
        Browser browser = browser();
        HttpResponse<String> terms = browser.get("/api/auth/terms");
        assertEquals(200, terms.statusCode());
        assertTrue(terms.body().contains("\"version\":\"member-test-terms-v1\""));
        assertTrue(terms.body().contains("\"developmentOnly\":true"));
        String termsVersion = "member-test-terms-v1";
        String csrf = browser.csrf();
        HttpResponse<String> registration = browser.post("/api/auth/register", csrf,
                Map.of("fullName", "HTTP Member", "email", " HTTP@Example.Test ",
                        "password", "member-local-test-passphrase", "acceptedTerms", true,
                        "termsVersion", termsVersion, "turnstileToken", "register-token"));
        assertEquals(201, registration.statusCode());
        assertEquals("", registration.body());
        assertTrue(browser.cookies().getCookieStore().get(baseUri).stream()
                .noneMatch(cookie -> cookie.getName().equals("JSESSIONID")),
                "Registration must not establish a session");
        assertEquals(401, browser.get("/api/auth/me").statusCode());

        assertEquals(409, browser.post("/api/auth/register", browser.csrf(),
                Map.of("fullName", "Duplicate Member", "email", "http@example.test",
                        "password", "member-local-test-passphrase", "acceptedTerms", true,
                        "termsVersion", termsVersion, "turnstileToken", "register-token-2")).statusCode());

        assertEquals(200, browser.get("/api/admin/auth/csrf").statusCode());
        String anonymousSessionId = browser.cookies().getCookieStore().get(baseUri).stream()
                .filter(cookie -> cookie.getName().equals("JSESSIONID"))
                .map(java.net.HttpCookie::getValue).findFirst().orElseThrow();
        HttpResponse<String> login = browser.post("/api/auth/login", browser.csrf(),
                Map.of("email", "http@example.test", "password", "member-local-test-passphrase", "turnstileToken", "login-token"));
        assertEquals(204, login.statusCode());
        String authenticatedSessionId = browser.cookies().getCookieStore().get(baseUri).stream()
                .filter(cookie -> cookie.getName().equals("JSESSIONID"))
                .map(java.net.HttpCookie::getValue).findFirst().orElseThrow();
        assertNotEquals(anonymousSessionId, authenticatedSessionId,
                "Login rotates the anonymous session identifier");
        String sessionCookieHeader = login.headers().allValues("set-cookie").stream()
                .filter(value -> value.startsWith("JSESSIONID="))
                .findFirst().orElseThrow();
        assertTrue(sessionCookieHeader.contains("HttpOnly"));
        assertTrue(sessionCookieHeader.contains("SameSite=Lax"));
        assertFalse(sessionCookieHeader.contains("Secure"), "Disposable loopback test uses HTTP cookies");

        for (int i = 0; i < 2; i++) {
            HttpResponse<String> session = browser.get("/api/auth/me");
            assertEquals(200, session.statusCode());
            assertTrue(session.body().contains("\"kind\":\"member\""));
            assertTrue(session.body().contains("\"userId\":\"1\""));
            assertTrue(session.body().contains("\"role\":\"USER\""));
            assertTrue(session.body().contains("\"onboardingComplete\":false"));
        }

        HttpResponse<String> initialPreferences = browser.get("/api/onboarding/preferences");
        assertEquals(200, initialPreferences.statusCode());
        assertTrue(initialPreferences.body().contains("\"userId\":\"1\""));
        assertTrue(initialPreferences.body().contains("\"onboardingComplete\":false"));
        String preferences = "{\"version\":1,\"genreIds\":[28],\"languageCodes\":[\"en\"],"
                + "\"moodIds\":[\"wonder\"],\"favouriteMovieIds\":[],\"runtime\":\"any\","
                + "\"company\":[],\"providerIds\":[],\"region\":\"IN\","
                + "\"progress\":{\"stage\":\"habits\"},\"onboardingComplete\":false}";
        assertEquals(200, browser.put("/api/onboarding/preferences", browser.csrf(), preferences).statusCode());
        assertTrue(browser.get("/api/onboarding/preferences").body().contains("\"genreIds\":[28]"));
        String skipped = "{\"version\":1,\"genreIds\":[],\"languageCodes\":[],\"moodIds\":[],"
                + "\"favouriteMovieIds\":[],\"runtime\":\"any\",\"company\":[],"
                + "\"providerIds\":[],\"region\":\"IN\",\"progress\":{\"stage\":\"opening\"},"
                + "\"onboardingComplete\":false}";
        assertEquals(200, browser.postJson("/api/onboarding/preferences/complete", browser.csrf(), skipped).statusCode());
        assertTrue(browser.get("/api/auth/me").body().contains("\"onboardingComplete\":true"));

        String oldSessionId = browser.cookies().getCookieStore().get(baseUri).stream()
                .filter(cookie -> cookie.getName().equals("JSESSIONID"))
                .map(java.net.HttpCookie::getValue).findFirst().orElseThrow();
        assertEquals(204, browser.post("/api/auth/logout", browser.csrf(), Map.of()).statusCode());
        assertEquals(401, browser.get("/api/auth/me").statusCode());
        HttpResponse<String> replay = HttpClient.newHttpClient().send(
                HttpRequest.newBuilder(baseUri.resolve("/api/auth/me"))
                        .header("Cookie", "JSESSIONID=" + oldSessionId).GET().build(),
                HttpResponse.BodyHandlers.ofString());
        assertEquals(401, replay.statusCode());
    }

    @Test
    void invalidTermsAndInvalidRegistrationAreRejectedOverHttp() throws Exception {
        Browser browser = browser();
        String csrf = browser.csrf();
        assertEquals(400, browser.post("/api/auth/register", csrf,
                Map.of("fullName", "Invalid Terms", "email", "invalid-terms@example.test",
                        "password", "member-local-test-passphrase", "acceptedTerms", false,
                        "termsVersion", "member-test-terms-v1", "turnstileToken", "invalid-terms-token")).statusCode());
        assertEquals(400, browser.post("/api/auth/register", browser.csrf(),
                Map.of("fullName", "Stale Terms", "email", "stale-terms@example.test",
                        "password", "member-local-test-passphrase", "acceptedTerms", true,
                        "termsVersion", "stale-v0", "turnstileToken", "stale-terms-token")).statusCode());
        assertEquals(400, browser.post("/api/auth/register", browser.csrf(),
                Map.of("fullName", " ", "email", "bad-email",
                        "password", "short", "acceptedTerms", true,
                        "termsVersion", "member-test-terms-v1", "turnstileToken", "bad-request-token")).statusCode());
        assertEquals(400, browser.post("/api/auth/register", browser.csrf(),
                Map.of("fullName", "Missing Acceptance", "email", "missing-terms@example.test",
                        "password", "member-local-test-passphrase",
                        "termsVersion", "member-test-terms-v1", "turnstileToken", "missing-acceptance-token")).statusCode());
        assertEquals(0, jdbc.queryForObject("SELECT count(*) FROM users", Integer.class));
    }

    @Test
    void invalidCsrfIsRejectedWithSpecificSafeError() throws Exception {
        Browser browser = browser();
        browser.csrf();
        HttpResponse<String> response = browser.post("/api/auth/register", "not-the-cookie-token",
                Map.of("fullName", "CSRF Member", "email", "csrf@example.test",
                        "password", "member-local-test-passphrase", "acceptedTerms", true,
                        "termsVersion", "member-test-terms-v1", "turnstileToken", "csrf-token"));
        assertEquals(403, response.statusCode());
        assertTrue(response.body().contains("CSRF_REJECTED"));
        assertEquals(0, jdbc.queryForObject("SELECT count(*) FROM users", Integer.class));
    }

    @Test
    void invalidTurnstileTokenIsRejectedBeforeRegistrationPersistence() throws Exception {
        Browser browser = browser();
        HttpResponse<String> response = browser.post("/api/auth/register", browser.csrf(),
                Map.of("fullName", "Bot Probe", "email", "bot@example.test",
                        "password", "member-local-test-passphrase", "acceptedTerms", true,
                        "termsVersion", "member-test-terms-v1", "turnstileToken", "bad-invalid"));
        assertEquals(400, response.statusCode());
        assertTrue(response.body().contains("BOT_CHECK_FAILED"));
        assertEquals(0, jdbc.queryForObject("SELECT count(*) FROM users", Integer.class));
    }

    @Test
    void registrationRateLimitIsSharedAndBoundedInPostgres() {
        for (int attempt = 0; attempt < 10; attempt++) {
            abusePrevention.checkRegistrationIp("192.0.2.14");
        }
        assertThrows(com.shiori.auth.MemberRateLimitException.class,
                () -> abusePrevention.checkRegistrationIp("192.0.2.14"));
    }

    @Test
    void registrationAccountLimitUsesNormalizedEmailAfterVerification() {
        for (int attempt = 0; attempt < 4; attempt++) {
            abusePrevention.checkRegistrationEmail(" Member@Example.Test ");
        }
        assertThrows(com.shiori.auth.MemberRateLimitException.class,
                () -> abusePrevention.checkRegistrationEmail("member@example.test"));
    }

    @Test
    void loginFailuresApplyTemporaryProgressiveDelayWithoutPermanentLockout() {
        String email = "throttle@example.test";
        String ip = "192.0.2.15";
        for (int attempt = 0; attempt < 5; attempt++) {
            abusePrevention.checkLogin(email, ip);
            abusePrevention.recordLoginFailure(email, ip);
        }
        assertThrows(com.shiori.auth.MemberRateLimitException.class,
                () -> abusePrevention.checkLogin(email, ip));
        assertTrue(jdbc.queryForObject("SELECT blocked_until IS NOT NULL FROM member_auth_rate_limits "
                + "WHERE scope='login_fail_email'", Boolean.class));
    }

    @Test
    void loginUsesEmailAndReturnsGenericFailuresForUnknownSuspendedAndAdminAccounts() throws Exception {
        String hash = passwordEncoder.encode("member-local-test-passphrase");
        jdbc.update("INSERT INTO users (full_name,email,password_hash,role,status) VALUES (?,?,?,'USER','ACTIVE')",
                "Suspended Member", "suspended@example.test", hash);
        jdbc.update("INSERT INTO users (username,email,password_hash,role,status) VALUES ('legacy-admin',?,?,'ADMIN','ACTIVE')",
                "admin@example.test", hash);
        jdbc.update("INSERT INTO users (full_name,email,password_hash,role,status) VALUES ('Active Member','active@example.test',?,'USER','ACTIVE')", hash);
        Long suspendedId = jdbc.queryForObject("SELECT id FROM users WHERE email='suspended@example.test'", Long.class);
        jdbc.update("UPDATE users SET status='SUSPENDED' WHERE id=?", suspendedId);

        for (String email : List.of("unknown@example.test", "suspended@example.test", "admin@example.test")) {
            Browser browser = browser();
            HttpResponse<String> failure = browser.post("/api/auth/login", browser.csrf(),
                    Map.of("email", email, "password", "member-local-test-passphrase", "turnstileToken", "login-token-" + email));
            assertEquals(401, failure.statusCode());
            assertTrue(failure.body().contains("Email or password was not accepted."));
            assertTrue(browser.cookies().getCookieStore().get(baseUri).stream()
                    .noneMatch(cookie -> cookie.getName().equals("JSESSIONID")));
        }
        Browser wrongPassword = browser();
        HttpResponse<String> rejected = wrongPassword.post("/api/auth/login", wrongPassword.csrf(),
                Map.of("email", "active@example.test", "password", "not-the-password", "turnstileToken", "wrong-password-token"));
        assertEquals(401, rejected.statusCode());
        assertTrue(rejected.body().contains("Email or password was not accepted."));
    }

    @Test
    void currentAccountStatusInvalidatesAnExistingMemberSession() throws Exception {
        userService.registerMember(new MemberRegistrationRequest("Status Member", "status@example.test",
                "member-local-test-passphrase", true, "member-test-terms-v1"));
        Browser browser = browser();
        assertEquals(204, browser.post("/api/auth/login", browser.csrf(),
                Map.of("email", "status@example.test", "password", "member-local-test-passphrase", "turnstileToken", "status-login-token")).statusCode());
        String sessionId = browser.cookies().getCookieStore().get(baseUri).stream()
                .filter(cookie -> cookie.getName().equals("JSESSIONID"))
                .map(java.net.HttpCookie::getValue).findFirst().orElseThrow();
        jdbc.update("UPDATE users SET status='SUSPENDED' WHERE email='status@example.test'");
        assertEquals(401, browser.get("/api/auth/me").statusCode());
        HttpResponse<String> replay = HttpClient.newHttpClient().send(
                HttpRequest.newBuilder(baseUri.resolve("/api/auth/me"))
                        .header("Cookie", "JSESSIONID=" + sessionId).GET().build(),
                HttpResponse.BodyHandlers.ofString());
        assertEquals(401, replay.statusCode());
    }

    @Test
    void draftThenCompletionPersistsAndLateHttpRetriesReturnTheCompletedSnapshot() throws Exception {
        long member = newOnboardingMember("preferences");
        Browser browser = signInForPreferences("preferences");
        var draft = preferences(28);
        var completed = preferences(18).withCompletion(true);

        assertEquals(200, browser.put("/api/onboarding/preferences", browser.csrf(), mapper().writeValueAsString(draft)).statusCode());
        assertStoredPreferences(member, draft);

        var response = browser.postJson("/api/onboarding/preferences/complete", browser.csrf(),
                mapper().writeValueAsString(preferences(18)));
        assertEquals(200, response.statusCode());
        var snapshot = new MemberPreferencesSnapshot(Long.toString(member), completed);
        assertEquals(snapshot, mapper().readValue(response.body(), MemberPreferencesSnapshot.class));
        assertStoredPreferences(member, completed);
        var savedAt = jdbc.queryForObject("SELECT updated_at FROM member_preferences WHERE user_id = ?", OffsetDateTime.class, member);

        String stale = mapper().writeValueAsString(draft);
        for (var retry : List.of(
                browser.put("/api/onboarding/preferences", browser.csrf(), stale),
                browser.postJson("/api/onboarding/preferences/complete", browser.csrf(), stale),
                browser.get("/api/onboarding/preferences"))) {
            assertEquals(200, retry.statusCode());
            assertEquals(snapshot, mapper().readValue(retry.body(), MemberPreferencesSnapshot.class));
        }
        assertTrue(browser.get("/api/auth/me").body().contains("\"onboardingComplete\":true"));
        assertStoredPreferences(member, completed);
        assertEquals(savedAt, jdbc.queryForObject(
                "SELECT updated_at FROM member_preferences WHERE user_id = ?", OffsetDateTime.class, member));
    }

    @Test
    void draftWaitingForCompletionCannotOverwriteTheCommittedSnapshot() {
        assertFirstCompletionWins(false);
    }

    @Test
    void concurrentCompletionKeepsTheFirstCommittedPreferences() {
        assertFirstCompletionWins(true);
    }

    @Test
    void completionQueuedBehindDraftUsesItsOwnSnapshot() {
        long member = newOnboardingMember("draft-first");
        var draft = preferences(28);
        var completed = preferences(18).withCompletion(true);
        try (var executor = Executors.newVirtualThreadPerTaskExecutor()) {
            var completionPid = new CompletableFuture<Integer>();
            var completion = transaction().execute(status -> {
                preferenceService().saveDraft(member, draft);
                assertStoredPreferences(member, draft);
                var pending = executor.submit(() -> transaction().execute(inner -> {
                    completionPid.complete(backendPid());
                    return preferenceService().complete(member, completed);
                }));
                awaitBlockedByCurrentTransaction(await(completionPid));
                return pending;
            });
            assertEquals(completed, await(completion).preferences());
        }
        assertStoredPreferences(member, completed);
    }

    @Test
    void rollingBackCompletionRestoresBothExistingDraftAndAccountFlag() {
        long member = newOnboardingMember("rollback");
        var draft = preferences(28);
        var completed = preferences(18).withCompletion(true);
        preferenceService().saveDraft(member, draft);

        transaction().executeWithoutResult(status -> {
            preferenceService().complete(member, completed);
            assertStoredPreferences(member, completed);
            status.setRollbackOnly();
        });

        assertStoredPreferences(member, draft);
        assertEquals(draft, preferenceService().load(member).preferences());
    }

    @Test
    void anonymousAndSuspendedSessionsCannotWritePreferences() throws Exception {
        long member = newOnboardingMember("locked-out");
        String body = mapper().writeValueAsString(preferences(28));
        Browser anonymous = browser();
        assertEquals(401, anonymous.put("/api/onboarding/preferences", anonymous.csrf(), body).statusCode());
        assertEquals(401, anonymous.postJson("/api/onboarding/preferences/complete", anonymous.csrf(), body).statusCode());

        Browser suspended = signInForPreferences("locked-out");
        String csrfBeforeSuspension = suspended.csrf();
        jdbc.update("UPDATE users SET status = 'SUSPENDED' WHERE id = ?", member);
        assertEquals(401, suspended.put("/api/onboarding/preferences", csrfBeforeSuspension, body).statusCode());
        assertEquals(401, suspended.postJson("/api/onboarding/preferences/complete", csrfBeforeSuspension, body).statusCode());
        assertFalse(jdbc.queryForObject("SELECT onboarding_complete FROM users WHERE id = ?", Boolean.class, member));
        assertEquals(0, jdbc.queryForObject("SELECT count(*) FROM member_preferences WHERE user_id = ?", Integer.class, member));
    }

    @Test
    void waitingWriterRechecksEligibilityAfterAnAccountIsSuspended() {
        long member = newOnboardingMember("suspending");
        var draft = preferences(28);
        preferenceService().saveDraft(member, draft);
        try (var executor = Executors.newVirtualThreadPerTaskExecutor()) {
            var waitingPid = new CompletableFuture<Integer>();
            var pending = transaction().execute(status -> {
                jdbc.update("UPDATE users SET status = 'SUSPENDED' WHERE id = ?", member);
                var waiting = executor.submit(() -> assertThrows(MemberPreferenceAccessException.class,
                        () -> transaction().execute(inner -> {
                            waitingPid.complete(backendPid());
                            return preferenceService().complete(member, preferences(18));
                        })));
                awaitBlockedByCurrentTransaction(await(waitingPid));
                return waiting;
            });
            await(pending);
        }
        assertStoredPreferences(member, draft);
    }

    private static void assertFirstCompletionWins(boolean retryCompletion) {
        long member = newOnboardingMember("first");
        long otherMember = newOnboardingMember("other");
        var original = preferences(18).withCompletion(true);
        var incoming = preferences(28);
        try (var executor = Executors.newVirtualThreadPerTaskExecutor()) {
            var competingPid = new CompletableFuture<Integer>();
            var pending = transaction().execute(status -> {
                preferenceService().complete(member, original);
                var sameMember = executor.submit(() -> transaction().execute(inner -> {
                    competingPid.complete(backendPid());
                    return retryCompletion ? preferenceService().complete(member, incoming)
                            : preferenceService().saveDraft(member, incoming);
                }));
                awaitBlockedByCurrentTransaction(await(competingPid));
                var independent = executor.submit(() -> preferenceService().complete(otherMember, incoming));
                assertEquals(incoming.withCompletion(true), await(independent).preferences());
                assertStoredPreferences(otherMember, incoming.withCompletion(true));
                return sameMember;
            });
            MemberPreferences acknowledged = await(pending).preferences();
            assertAll(() -> assertEquals(original, acknowledged), () -> assertStoredPreferences(member, original));
        }
        assertStoredPreferences(otherMember, incoming.withCompletion(true));
    }

    private static void awaitBlockedByCurrentTransaction(int blockedPid) {
        int blockingPid = backendPid();
        long deadline = System.nanoTime() + TimeUnit.SECONDS.toNanos(5);
        do {
            if (Boolean.TRUE.equals(jdbc.queryForObject(
                    "SELECT ? = ANY(pg_blocking_pids(?))", Boolean.class, blockingPid, blockedPid))) return;
            LockSupport.parkNanos(TimeUnit.MILLISECONDS.toNanos(10));
        } while (System.nanoTime() < deadline);
        fail("PostgreSQL did not observe the competing transaction waiting for the held write");
    }

    private static <T> T await(Future<T> future) {
        try {
            return future.get(10, TimeUnit.SECONDS);
        } catch (InterruptedException exception) {
            Thread.currentThread().interrupt();
            throw new AssertionError("Interrupted while waiting for the competing transaction", exception);
        } catch (ExecutionException | TimeoutException exception) {
            throw new AssertionError("Competing transaction did not finish successfully", exception);
        }
    }

    private static int backendPid() {
        return jdbc.queryForObject("SELECT pg_backend_pid()", Integer.class);
    }

    private static long newOnboardingMember(String account) {
        return userService.registerMember(new MemberRegistrationRequest("Preferences Member",
                account + "@example.test", "member-local-test-passphrase", true, "member-test-terms-v1")).getId();
    }

    private static Browser signInForPreferences(String account) throws Exception {
        Browser browser = browser();
        assertEquals(204, browser.post("/api/auth/login", browser.csrf(), Map.of(
                "email", account + "@example.test", "password", "member-local-test-passphrase",
                "turnstileToken", "preferences-login-" + account)).statusCode());
        return browser;
    }

    private static MemberPreferences preferences(int genreId) {
        return new MemberPreferences(1, List.of(genreId), List.of("en"), List.of(), List.of(),
                MemberPreferences.RuntimePreference.shortDuration, List.of(), List.of(), "IN",
                new MemberPreferences.Progress(MemberPreferences.Stage.habits), false);
    }

    private static void assertStoredPreferences(long member, MemberPreferences expected) {
        String stored = jdbc.queryForObject(
                "SELECT preferences::text FROM member_preferences WHERE user_id = ?", String.class, member);
        assertEquals(expected, mapper().readValue(stored, MemberPreferences.class));
        assertEquals(expected.onboardingComplete(), jdbc.queryForObject(
                "SELECT onboarding_complete FROM users WHERE id = ?", Boolean.class, member));
    }

    private static TransactionTemplate transaction() {
        return new TransactionTemplate(context.getBean(PlatformTransactionManager.class));
    }

    private static MemberPreferencesService preferenceService() {
        return context.getBean(MemberPreferencesService.class);
    }

    private static ObjectMapper mapper() {
        return context.getBean(ObjectMapper.class);
    }

    private static Browser browser() {
        var cookies = new java.net.CookieManager(null, java.net.CookiePolicy.ACCEPT_ALL);
        return new Browser(HttpClient.newBuilder().cookieHandler(cookies).build(), cookies);
    }

    private record Browser(HttpClient client, java.net.CookieManager cookies) {
        HttpResponse<String> get(String path) throws Exception {
            return client.send(HttpRequest.newBuilder(baseUri.resolve(path))
                    .header("Accept", "application/json")
                    .header("Origin", "http://127.0.0.1:5173").GET().build(),
                    HttpResponse.BodyHandlers.ofString());
        }

        String csrf() throws Exception {
            HttpResponse<String> response = get("/api/auth/csrf");
            assertEquals(200, response.statusCode());
            var cookie = cookies.getCookieStore().get(baseUri).stream()
                    .filter(value -> value.getName().equals("XSRF-TOKEN"))
                    .findFirst().orElse(null);
            if (cookie == null) {
                var names = response.headers().allValues("set-cookie").stream()
                        .map(value -> value.substring(0, value.indexOf('=')))
                        .toList();
                throw new AssertionError("CSRF response cookie names: " + names);
            }
            assertTrue(response.body().contains("\"headerName\":\"X-XSRF-TOKEN\""));
            return cookie.getValue();
        }

        HttpResponse<String> post(String path, String csrf, Map<String, ?> body) throws Exception {
            return mutate(path, csrf, json(body), "POST");
        }

        HttpResponse<String> put(String path, String csrf, String body) throws Exception {
            return mutate(path, csrf, body, "PUT");
        }

        HttpResponse<String> postJson(String path, String csrf, String body) throws Exception {
            return mutate(path, csrf, body, "POST");
        }

        private HttpResponse<String> mutate(String path, String csrf, String body, String method) throws Exception {
            return client.send(HttpRequest.newBuilder(baseUri.resolve(path))
                    .header("Accept", "application/json")
                    .header("Origin", "http://127.0.0.1:5173")
                    .header("Content-Type", "application/json")
                    .header("X-XSRF-TOKEN", csrf)
                    .method(method, HttpRequest.BodyPublishers.ofString(body, StandardCharsets.UTF_8))
                    .build(), HttpResponse.BodyHandlers.ofString());
        }
    }

    private static String json(Map<String, ?> values) {
        StringBuilder result = new StringBuilder("{");
        boolean first = true;
        for (var entry : values.entrySet()) {
            if (!first) result.append(',');
            first = false;
            result.append('"').append(escape(entry.getKey())).append("\":");
            Object value = entry.getValue();
            if (value instanceof Boolean || value instanceof Number) result.append(value);
            else result.append('"').append(escape(String.valueOf(value))).append('"');
        }
        return result.append('}').toString();
    }

    private static String escape(String value) {
        return value.replace("\\", "\\\\").replace("\"", "\\\"");
    }
}
