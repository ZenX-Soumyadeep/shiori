package com.shiori.auth;

import java.net.InetAddress;
import java.sql.Timestamp;
import java.time.Duration;
import java.time.Instant;
import java.util.Locale;
import java.util.concurrent.atomic.AtomicLong;

import jakarta.servlet.http.HttpServletRequest;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;

/** Durable, hashed member-authentication limits shared across application instances. */
@Service
public class MemberAbusePreventionService {
    private final JdbcTemplate jdbc;
    private final TurnstileService turnstile;
    private final String trustedIpHeader;
    private final AtomicLong operations = new AtomicLong();

    public MemberAbusePreventionService(JdbcTemplate jdbc, TurnstileService turnstile,
            @Value("${shiori.security.client-ip-header:}") String trustedIpHeader) {
        this.jdbc = jdbc;
        this.turnstile = turnstile;
        this.trustedIpHeader = trustedIpHeader == null ? "" : trustedIpHeader.trim();
    }

    public String clientIp(HttpServletRequest request) {
        String forwarded = trustedIpHeader.isEmpty() ? null : request.getHeader(trustedIpHeader);
        String candidate = isLiteralIp(forwarded) ? forwarded.trim() : request.getRemoteAddr();
        if (!isLiteralIp(candidate)) return "unknown";
        try { return InetAddress.getByName(candidate).getHostAddress().toLowerCase(Locale.ROOT); }
        catch (Exception ignored) { return "unknown"; }
    }

    public void checkRegistrationIp(String clientIp) {
        enforceFixed("register_ip", clientIp, Duration.ofMinutes(15), 10);
    }

    /** Called after CAPTCHA validation, so failed challenges cannot reserve a victim's email bucket. */
    public void checkRegistrationEmail(String email) {
        String contact = normalizeEmail(email);
        String registrationIdentity = jdbc.queryForObject(
                "SELECT COALESCE(member_gmail_mailbox(?), ?)", String.class, contact, contact);
        enforceFixed("register_email", registrationIdentity, Duration.ofHours(1), 4);
    }

    public void checkLogin(String email, String clientIp) {
        enforceFixed("login_ip", clientIp, Duration.ofMinutes(15), 120);
        enforceNotBlocked("login_fail_ip", clientIp);
        enforceNotBlocked("login_fail_email", normalizeEmail(email));
    }

    public void recordLoginFailure(String email, String clientIp) {
        int ipFailures = increment("login_fail_ip", clientIp, Duration.ofMinutes(15)).attempts();
        int emailFailures = increment("login_fail_email", normalizeEmail(email), Duration.ofMinutes(15)).attempts();
        applyProgressiveDelay("login_fail_ip", clientIp, ipFailures);
        applyProgressiveDelay("login_fail_email", normalizeEmail(email), emailFailures);
    }

    public void clearLoginFailures(String email, String clientIp) {
        jdbc.update("DELETE FROM member_auth_rate_limits WHERE "
                + "(scope = 'login_fail_ip' AND subject_hash = ?) OR "
                + "(scope = 'login_fail_email' AND subject_hash = ?)",
                hash("login_fail_ip", clientIp), hash("login_fail_email", normalizeEmail(email)));
    }

    private void enforceFixed(String scope, String value, Duration window, int max) {
        Bucket bucket = increment(scope, value, window);
        if (bucket.attempts() > max) {
            long retry = Math.max(1, Duration.between(Instant.now(), bucket.windowStarted().plus(window)).toSeconds());
            throw new MemberRateLimitException(retry);
        }
    }

    private Bucket increment(String scope, String value, Duration window) {
        String key = hash(scope, value);
        Bucket bucket = jdbc.queryForObject("""
                INSERT INTO member_auth_rate_limits
                    (scope, subject_hash, window_started_at, attempt_count, updated_at)
                VALUES (?, ?, CURRENT_TIMESTAMP, 1, CURRENT_TIMESTAMP)
                ON CONFLICT (scope, subject_hash) DO UPDATE SET
                    window_started_at = CASE
                        WHEN member_auth_rate_limits.window_started_at <= CURRENT_TIMESTAMP - (? * INTERVAL '1 second')
                        THEN CURRENT_TIMESTAMP ELSE member_auth_rate_limits.window_started_at END,
                    attempt_count = CASE
                        WHEN member_auth_rate_limits.window_started_at <= CURRENT_TIMESTAMP - (? * INTERVAL '1 second')
                        THEN 1 ELSE member_auth_rate_limits.attempt_count + 1 END,
                    blocked_until = CASE
                        WHEN member_auth_rate_limits.window_started_at <= CURRENT_TIMESTAMP - (? * INTERVAL '1 second')
                        THEN NULL ELSE member_auth_rate_limits.blocked_until END,
                    updated_at = CURRENT_TIMESTAMP
                RETURNING attempt_count, window_started_at
                """, (rs, row) -> new Bucket(rs.getInt(1), rs.getTimestamp(2).toInstant()),
                scope, key, window.toSeconds(), window.toSeconds(), window.toSeconds());
        if ((operations.incrementAndGet() & 1023L) == 0) {
            jdbc.update("DELETE FROM member_auth_rate_limits WHERE updated_at < CURRENT_TIMESTAMP - INTERVAL '2 days'");
        }
        return bucket;
    }

    private void enforceNotBlocked(String scope, String value) {
        Timestamp blocked = jdbc.query("SELECT blocked_until FROM member_auth_rate_limits "
                        + "WHERE scope = ? AND subject_hash = ? AND blocked_until > CURRENT_TIMESTAMP",
                rs -> rs.next() ? rs.getTimestamp(1) : null, scope, hash(scope, value));
        if (blocked != null) {
            throw new MemberRateLimitException(Math.max(1, Duration.between(Instant.now(), blocked.toInstant()).toSeconds()));
        }
    }

    private void applyProgressiveDelay(String scope, String value, int failures) {
        if (failures < 5) return;
        long seconds = Math.min(300, 5L << Math.min(6, failures - 5));
        jdbc.update("UPDATE member_auth_rate_limits SET blocked_until = GREATEST("
                + "COALESCE(blocked_until, CURRENT_TIMESTAMP), CURRENT_TIMESTAMP + (? * INTERVAL '1 second')) "
                + "WHERE scope = ? AND subject_hash = ?", seconds, scope, hash(scope, value));
    }

    private String hash(String scope, String value) {
        return turnstile.hmac("rate-limit:" + scope, value == null ? "" : value);
    }

    private static String normalizeEmail(String email) {
        return email == null ? "" : email.trim().toLowerCase(Locale.ROOT);
    }

    private static boolean isLiteralIp(String value) {
        if (value == null || value.isBlank() || value.length() > 45 || !value.matches("[0-9a-fA-F:.]+")) return false;
        try { return InetAddress.getByName(value).getAddress().length == 4 || value.contains(":"); }
        catch (Exception ignored) { return false; }
    }

    private record Bucket(int attempts, Instant windowStarted) { }
}
