# Developer setup

## SENTINEL safe setup

SENTINEL is an explicitly authorized full-stack exception to older frontend-only notes below. Java25/Maven compile the current backend. The [SENTINEL guide](SENTINEL.md#safe-validation-and-evidence-limits) gives exact disposable-loopback PostgreSQL tests and [console provisioning procedure](SENTINEL.md#provisioning-lifecycle). No shared Neon execution is authorized. Ordinary existing Spring startup runs Flyway; do not start it against team data as a UI preview.

Activate the `sentinel` profile with externally injected key/settings from the empty [backend example](../backend/.env.example). TOTP key is base64-encoded32 bytes and must remain durable/private. Secure cookies default true; HTTP-only development requires explicit loopback binding and false override. Vite proxies only `/api/admin` to127.0.0.1:8080. Member/TMDB configuration remains unchanged. Browser and production infrastructure acceptance are separate.

ECLIPSE update: development-only `/dev/eclipse` previews splash variants, spiral/static fallback, isolated dither and non-authenticating PRISM V3 states. The existing catalogue configuration is reused. The integration checkout now contains owner-merged backend source; historical documentation-only snapshot notes below do not authorize backend changes or imply runtime integration.

This guide owns repository-wide setup. [Frontend](../frontend/README.md) and [backend](../backend/README.md) guides own their runtime details. Commands use actual scripts/configuration, not an assumed monorepo build.

## Requirements

| Tool | Verified source / local check |
|---|---|
| Bun | Approved manager; 1.4.5 used locally; `frontend/bun.lock` is authoritative |
| Node.js | Installed Vite 7.3.8 declares `^20.19.0 \|\| >=22.12.0`; local checks used 26.13.0. No project engine pin exists. |
| Java | Separate origin/backend POM at 1f16fe8 targets **25**; the earlier local JDK 21 observation is not sufficient for that branch. No Java implementation exists in this checkout. |
| Maven | Required for the separate backend branch; prior local observation was 3.10.0. No backend build or wrapper exists here. |

No exact Bun/Maven minimum has been approved or pinned. Observed versions are not a guarantee for every platform.

## Frontend installation and checks

```bash
cd frontend
bun install --frozen-lockfile
bun run dev
```

The retained **frontend** `package-lock.json` is historical and differs from its manifest. Do not mix frontend package-manager installs or delete it without coordinated approval. ATLAS adds root documentation scripts; concurrent work also added root Neon dependencies/configuration and a separate root lockfile. Preserve that work without treating it as a connected production service or approved auth replacement. No root install/Neon command is needed for the documentation scripts.

Run `bun run typecheck`, `bun run test` and `bun run build` from `frontend/`. `bun run preview` serves production output with no development catalogue proxy or preview bypass. The Vite terminal reports the actual port; development binds to loopback by default.

## Optional live movie catalogue

Create `frontend/.env.local` locally using the empty names in [the example](../frontend/.env.example). Set `TMDB_API_KEY` to the **TMDB API Read Access Token**, without a `Bearer` prefix. This variable name is retained, but the proxy uses Bearer authorization in a header, not a query-string API key. Never use a `VITE_` prefix.

Restart development after local configuration changes. No token is required for fixture tests. Missing/unauthorized/rate-limited catalogue access produces honest failure states; optional preference collection remains available. Never send credentials through chat or copy real environment contents into documentation.

## Routes and production limitations

| Route | Access |
|---|---|
| `/`, `/login`, `/register`, `/forgot-password`, `/reset-password` | Public landing/auth interfaces |
| `/admin/login` | Separate administrator interface; authority is server-controlled |
| `/onboarding` | Fresh incomplete-member session; completed/admin sessions bypass |
| `/app/home` | Fresh completed-member session; Home inside persistent shell |
| `/app/discover`, `/app/arena`, `/app/social`, `/app/planner`, `/app/library` | Guarded boundaries, not complete modules |
| `/dev/onboarding`, `/dev/app/home`, sibling `/dev/app/*` modules, `/dev/optics` | Development only; no production session is created |

Production needs configured AuthAdapter, OnboardingPreferenceAdapter, MovieCatalogAdapter and account/personal-action adapters. Separate backend endpoint source exists but is not wired or an agreed complete PRISM contract. Host SPA history rewrites remain unverified. See [API Contracts](API-CONTRACTS.md).

## Backend

The [backend guide](../backend/README.md) distinguishes this documentation-only directory from origin/backend at 1f16fe8: Java 25 / Boot 4.2.0, PostgreSQL/JPA/Flyway and session-auth source. Do not run Maven here or restore a bootstrap. Removal at 08a9949 has an unconfirmed reason; backend build, database connectivity and frontend integration remain unverified. Backend-team coordination and any Git operations remain owner-controlled.

## Repository documentation

From the root, with no documentation dependency installation:

```bash
bun run docs:check
bun run docs:test
```

The validator checks relative links/headings, map coverage, disclosure balance and owned SVG safety/structure. It does not validate external websites, optical paint or live services. See [maintenance](README.md#maintenance).
