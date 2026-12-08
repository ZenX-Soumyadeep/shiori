# Backend status and branch guide

## Current checkout versus backend branch

The merged frontend snapshot **bf3dee2** commits only this guide under `backend/`; it contains no local Maven project or backend implementation. Main-line commit **08a9949** removed backend implementation files. **The backend team's reason for that removal is unconfirmed.** Do not infer abandonment, restore an older bootstrap or run Maven in this documentation-only directory.

The locally available remote-tracking ref **origin/backend** resolves to **1f16fe8a19f273d78d77e357baf9ef05d77769ee**. Its [pinned backend tree](https://github.com/ZenX-Soumyadeep/shiori/tree/1f16fe8a19f273d78d77e357baf9ef05d77769ee/backend) was inspected using read-only Git, without fetching, switching branches or copying source here. This is branch-source evidence, not a verified deployment or working frontend integration.

[Setup](../docs/SETUP.md) · [Backend map](../docs/REPOSITORY-MAP.md#backend) · [Integration gaps](../docs/API-CONTRACTS.md#backend-branch-observations)

## Verified branch progress

| Area | Source at 1f16fe8; not present locally |
|---|---|
| Runtime/build | [POM](https://github.com/ZenX-Soumyadeep/shiori/blob/1f16fe8a19f273d78d77e357baf9ef05d77769ee/backend/pom.xml) declares **Java 25**, **Spring Boot 4.2.0**, Maven and the Boot plugin; no wrapper found |
| Dependencies | Web MVC, PostgreSQL runtime driver, Data JPA, Flyway/PostgreSQL support, Security, Validation and Actuator; Boot and Security test dependencies |
| Application | `com.shiori.ShioriApplication` boots the app; `auth`, `security`, `user` and `error` packages provide authentication/user foundations |
| Registration | Username/email/password DTO validation, trimmed username, lowercased email, duplicate checks, BCrypt encoding and JPA repository save |
| Sessions | Username-or-email login, security-context persistence through HTTP session, CSRF endpoint, current-user response and configured session/cookie invalidation on logout |
| Database | PostgreSQL/JPA configuration and [V1 users migration](https://github.com/ZenX-Soumyadeep/shiori/blob/1f16fe8a19f273d78d77e357baf9ef05d77769ee/backend/src/main/resources/db/migration/V1__CreateUsers.sql); schema includes roles, status and password hashes |
| Error handling | Typed responses for registration conflicts, validation failures and authentication errors |
| Tests | Test dependencies declared, but no backend test source found in the pinned tree; no backend tests/build executed here |

The initial ATLAS report inspected an older Java 21 / Boot 4.0.10 bootstrap. That historical evidence is retained in [ATLAS](../docs/ATLAS.md); it does not describe the current checkout or this newer branch.

## Configuration and database limitations

Branch configuration names `DB_HOST`, `DB_DIRECT_HOST`, `DB_NAME`, `DB_USERNAME` and `DB_PASSWORD`, with separate datasource and Flyway PostgreSQL URLs. Supply secrets only through the backend team's approved environment/profile process; no values or connection strings are reproduced here. Schema validation, Flyway and management properties are source declarations, not evidence of a working Neon/database connection.

PostgreSQL/JPA/Flyway and session-auth code are implemented on the branch. pgvector, Caffeine, production hosting, successful migrations, dependency resolution, runtime security and browser integration were not verified. Do not treat root Neon experiments as a wired Spring/React service.

## Validation

There is **no backend build to run in this checkout**. In an owner-managed working copy of the pinned backend implementation, Java **25** and Maven are the declared prerequisites; `mvn test`, `mvn package` and `mvn spring-boot:run` are relevant lifecycle/plugin commands. They were not executed or verified here, and test dependencies alone do not prove test coverage. Branch switching, restoration and merges remain owner/team decisions.

The branch's auth DTOs/session response do not yet satisfy PRISM's full identity/phone/onboarding/admin/OAuth/QR/recovery requirements. See [the observed branch contract gaps](../docs/API-CONTRACTS.md#backend-branch-observations). No production contract or authenticated React session is claimed by this documentation reconciliation.
