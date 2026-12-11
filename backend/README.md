# SHIORI backend status



`https://shiori-8qw7.onrender.com`

## Stack

- Java 25
- Spring Boot 4.2.0
- Maven
- PostgreSQL on Neon
- Spring Data JPA and Hibernate
- Flyway PostgreSQL migrations
- Spring Security session authentication and CSRF protection
- Spring Boot Actuator health checks

## Current implementation

- `com.shiori.auth`: registration, login, current-session and CSRF endpoints
- `com.shiori.user`: user entity, roles, validation, repository and service
- `com.shiori.security`: password encoding, session security, CORS and secure cookies
- `com.shiori.error`: JSON error responses and global exception handling
- `src/test`: focused user-service test coverage

The current foundation supports username-or-email plus password, session cookies, `/api/auth/me`, logout and duplicate/validation errors.

The frontend adapter is not configured yet. Therefore the Vercel authentication interface remains a frontend contract rather than a working browser session.

## Database migrations

The repository contains:

- `V1__CreateUsers.sql`
- `V2__AddOnboardingStatus.sql`
- `V3__SentinelRealm.sql` — additive Sentinel schema; renumbered from V2 after the merge introduced a duplicate migration version. SQL contents are unchanged.

The V1/V2 Neon validation below is historical evidence from 2026-12-10. Production application of V3 requires a successful deployment; a local build does not prove that it has run on Neon.

## Verified on 2026-12-10

- `mvn test`: 1 test passed, 0 failures
- Render application started on port `10000`
- Neon PostgreSQL connection succeeded
- Flyway validated 2 migrations
- Flyway reported the schema as up to date
- Public Actuator health returned HTTP `200`
- Public CSRF, login, authenticated-session and logout checks completed

## Planned authentication work

The final Sentinel design is not implemented yet:

- verified member email OTP
- separate `/admin/login` frontend flow
- server-generated `SA@` and `MD@` Admin IDs
- `SUPER_ADMIN` and `MODERATOR` roles
- database-backed permissions and admin allowlist
- password plus TOTP for administrators
- disabled public admin registration
- security audit records

Do not treat the frontend route or a selected role in the browser as authorization. All permissions must be enforced by the backend.

## Local commands

```bash
cd backend
mvn test
mvn spring-boot:run
```

Keep Neon credentials in local or hosting environment variables. Never commit `.env` files, passwords, tokens or private connection strings.
