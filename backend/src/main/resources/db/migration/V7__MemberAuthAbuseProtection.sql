-- Hashed, bounded member-authentication throttles and one-use Turnstile tokens.
-- V1-V6 are already applied and remain immutable.
CREATE TABLE member_auth_rate_limits (
    scope VARCHAR(32) NOT NULL,
    subject_hash CHAR(64) NOT NULL,
    window_started_at TIMESTAMP WITH TIME ZONE NOT NULL,
    attempt_count INTEGER NOT NULL CHECK (attempt_count > 0),
    blocked_until TIMESTAMP WITH TIME ZONE,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (scope, subject_hash),
    CONSTRAINT member_auth_rate_limits_scope_check
        CHECK (scope IN ('register_ip', 'register_email', 'login_ip', 'login_fail_ip', 'login_fail_email'))
);

CREATE INDEX member_auth_rate_limits_updated_idx ON member_auth_rate_limits (updated_at);

CREATE TABLE member_auth_consumed_tokens (
    token_hash CHAR(64) PRIMARY KEY,
    consumed_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL
);

CREATE INDEX member_auth_consumed_tokens_expiry_idx ON member_auth_consumed_tokens (expires_at);
