# Backend

This directory contains the current Java/Spring source in the owner-created integration checkout. Source presence does not establish a running service, connected database, production deployment or completed frontend integration.

## Current source

- Java 25, Spring Boot, Spring Security, PostgreSQL, JDBC/JPA and Flyway are declared in `pom.xml`.
- `com.shiori.auth`, `com.shiori.user` and `com.shiori.security` implement member email/password registration, login, server-side session lookup/logout, CSRF and account-status enforcement. `frontend/src/main.tsx` configures the same-origin Spring adapter before rendering.
- `com.shiori.onboarding` provides session-scoped preference load/draft/complete endpoints; completion persists JSONB preferences and the onboarding flag in one transaction. Flyway V6 is required before deploying these endpoints.
- `com.shiori.admin` contains separate administrator authentication, MFA, sessions, provisioning, recovery and API authorization. The frontend uses its dedicated adapter under `frontend/src/features/admin/`.
- Admin HTTP requests use `/api/admin/**`; the dashboard overview endpoint is `/api/admin/dashboard`.
- `src/main/resources/application-admin.properties` contains the current opt-in admin configuration. `application-sentinel.properties` remains as a profile compatibility alias.

## Database migration history

- `V1__CreateUsers.sql` creates the member table.
- `V2__AddOnboardingStatus.sql` adds onboarding state.
- `V3__SentinelRealm.sql` adds the administrator tables. Its filename and `sentinel_*` table names are retained to preserve the existing Flyway identity and stored schema contract. The SQL contents were not renamed as part of the source naming cleanup.
- `V4__MemberIdentityFoundation.sql` adds full-name/email-verification/terms-acceptance member fields.
- `V5__AllowNullableUsername.sql` permits username-free registrations while retaining legacy usernames.
- `V6__MemberPreferences.sql` adds a foreign-keyed JSONB preferences row for each member that saves onboarding data.

Do not edit an applied migration to rename its identifier or table names. Any future schema rename requires a new forward migration and coordinated database review.

## Configuration

Activate the `admin` profile with operator-managed configuration. New settings use the `ADMIN_*` environment names and `shiori.admin.*` properties. The previous `sentinel` profile and `SENTINEL_*` environment names remain compatibility aliases; new setup should use the plain names. Keep keys, database credentials and account details outside source control.

Member registration remains closed by default. Production must supply `SHIORI_MEMBER_TERMS_ENABLED=true`, an owner-approved `SHIORI_MEMBER_TERMS_VERSION`, and the complete owner-approved `SHIORI_MEMBER_TERMS_CONTENT`. The frontend displays that exact text. Blank/missing values keep `GET /api/auth/terms` unavailable and prevent registration; the development fixture flag is not needed for production terms.

Member registration and login require Cloudflare Turnstile. Configure `SHIORI_TURNSTILE_SECRET_KEY` only in the backend runtime secret store and `SHIORI_TURNSTILE_HOSTNAME` to the exact browser hostname. Configure public `VITE_TURNSTILE_SITE_KEY` at frontend build time. The dev profile uses Cloudflare's official dummy credentials only for local testing; the production profile rejects dummy credentials and fails startup when the secret is missing. Verification uses the fixed Cloudflare Siteverify URI with bounded timeouts, action/hostname validation and no token logging. Flyway V7 stores HMAC fingerprints for one-use tokens and hashed rate-limit keys; it must be applied before rollout.

Production rate limiting assumes the backend is reachable only through the Cloudflare Worker service binding, which forwards Cloudflare's edge-generated `CF-Connecting-IP`. The app ignores arbitrary `X-Forwarded-For`; do not expose the origin directly while trusting this header. If private ingress cannot be guaranteed, set `SHIORI_TRUSTED_CLIENT_IP_HEADER` empty and use only the direct peer address until the trusted proxy boundary is corrected.

## Verification and limits

From the repository root, compile with `mvn -B -o -f backend/pom.xml -DskipTests compile`. The isolated PostgreSQL suite is opt-in and deliberately rejects databases outside its disposable loopback target. Follow [Admin security](../docs/ADMIN-SECURITY.md) before running it.

The member contracts are documented in [API Contracts](../docs/API-CONTRACTS.md). Isolated PostgreSQL HTTP tests are not browser acceptance. Local Firefox authentication was reported by the owner; the current production backend and browser flow remain unverified. See [Acceptance](../docs/ACCEPTANCE.md) for dated evidence and release blockers.
