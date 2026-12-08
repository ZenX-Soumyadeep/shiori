# SHIORI backend

This guide describes inspected source only. ATLAS changes documentation, **not implementation, dependencies, configuration or migrations**.

[Setup](../docs/SETUP.md) · [Backend map](../docs/REPOSITORY-MAP.md#backend) · [API boundaries](../docs/API-CONTRACTS.md)

## Verified foundation

| Area | Actual checkout |
|---|---|
| Language/build | Java 21; Maven [pom.xml](pom.xml); no wrapper |
| Framework | Spring Boot parent 4.0.10 and Spring Boot Maven plugin |
| Dependencies | Web MVC, Actuator and Validation starters |
| Package | `com.shiori`; [ShioriApplication.java](src/main/java/com/shiori/ShioriApplication.java) is the bootstrap entry |
| Configuration | [application.properties](src/main/resources/application.properties); loopback binding, port 8080 |
| Health | Actuator health is the only explicitly exposed management endpoint; no live response verified |
| Application APIs | No application controllers/services/repositories or backend authentication found |
| Tests/migrations | No test source, test starter, migration directory, Flyway dependency or schema implementation found |

## Configuration and database limitations

Current properties retain legacy **MySQL datasource** and **Hibernate** settings and refer to `DB_PASSWORD`. No password value is stored in that file. Do not publish connection strings or put secrets in tracked configuration.

The POM has **no JDBC/JPA starter, MySQL/PostgreSQL driver, Spring Security, Flyway, pgvector or Caffeine dependency**. Properties alone do not establish persistence. Startup and database behavior were not verified by ATLAS.

Approved direction: Java/Spring Boot/Spring Security with Neon PostgreSQL, pgvector, Flyway and Caffeine. Migration strategy and transport/security contracts remain pending agreement and implementation. The academic MySQL requirement is a separate [reconciliation item](../docs/DECISIONS.md).

An ignored `application-local.properties` pattern exists, but no profile loading/activation contract is assumed. Setting `DB_PASSWORD` alone does not add a driver or make integration operational. Backend owners must reconcile configuration/dependencies in an approved milestone.

## Startup commands

Use Java 21 and Maven; local inspection found JDK 21 and Maven 3.10.0. There is no wrapper. From `backend/`:

```bash
mvn spring-boot:run
```

This follows the declared plugin. ATLAS did not run the backend or verify startup, database access or health behavior. Existing generated `target/` output remains untouched and ignored.

## Validation

From `backend/`:

```bash
mvn test
mvn package
```

These are lifecycle commands, not evidence of a test suite. No tests/test starter are present, so `mvn test` cannot prove domain behavior. ATLAS did not execute these commands because backend inspection was read-only. Add meaningful tests with an authorized backend implementation.

No operational member/admin, catalogue, Arena, planner or preference HTTP endpoints are supplied by this bootstrap. Frontend TypeScript adapters are integration needs, not existing Java APIs.
