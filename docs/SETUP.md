# Developer setup

## Admin security setup

The current checkout includes the admin backend and frontend adapter. The [admin security guide](ADMIN-SECURITY.md#safe-validation-and-evidence-limits) documents isolated PostgreSQL verification and the [console provisioning procedure](ADMIN-SECURITY.md#provisioning-lifecycle). No shared database operation is authorized here. Spring startup runs Flyway; do not start it against shared data as a UI preview.

Activate the `admin` profile and supply the `ADMIN_*` settings from a private runtime configuration. `ADMIN_TOTP_KEY` must contain a durable Base64-encoded 32-byte key. Secure cookies default to true; HTTP-only development requires explicit loopback binding and the false override. Vite proxies `/api/admin` to `127.0.0.1:8080`. The previous `sentinel` profile and `SENTINEL_*` values remain compatibility aliases. Browser and production infrastructure acceptance are separate.

Development-only `/dev/preview` previews splash variants, spiral/static fallback, dissolve treatment and non-authenticating authentication states. It reuses the existing catalogue configuration. The preview creates no authenticated session.

This guide owns repository-wide setup. [Frontend](../frontend/README.md) and [backend](../backend/README.md) guides own their runtime details. Commands use actual scripts/configuration, not an assumed monorepo build.

## Requirements

| Tool | Verified source / local check |
|---|---|
| Bun | Approved manager; 1.4.5 used locally; `frontend/bun.lock` is authoritative |
| Node.js | Installed Vite 7.3.8 declares `^20.19.0 \|\| >=22.12.0`; local checks used 26.13.0. No project engine pin exists. |
| Java | Current backend POM targets **25**. The backend guide records the available Maven compile command. |
| Maven | Required for backend compilation; there is no Maven wrapper in this checkout. |

No exact Bun/Maven minimum has been approved or pinned. Observed versions are not a guarantee for every platform.

## Frontend installation and checks

```bash
cd frontend
bun install --frozen-lockfile
bun run dev
```

The retained **frontend** `package-lock.json` is historical and differs from its manifest. Do not mix frontend package-manager installs or delete it without coordinated approval. Root documentation commands have no runtime dependencies; the former Neon sample and its root lockfile were archived and removed. No root install is needed for the documentation scripts.

Run `bun run typecheck`, `bun run test` and `bun run build` from `frontend/`. `bun run preview` serves production output with no development catalogue proxy or preview bypass. The Vite terminal reports the actual port; development binds to loopback by default.

The active frontend preserves the original team's visual implementation and existing React/Three catalogue dependencies; the alternate presentation's GSAP, Lenis, Anime.js, Vanta and added font packages have been removed. Keep the Bun lockfile in sync for approved dependency updates. See [current frontend ownership](ARCHITECTURE.md#verified-frontend) and [dependency notices](../frontend/THIRD_PARTY_NOTICES.md).

The app uses WebGL and Three.js. No application shader uses the WGSL build transform, so the frontend does not require vgpu or its Node GPU adapter.

## Optional live movie catalogue

Create `frontend/.env.local` locally using the empty names in [the example](../frontend/.env.example). Set `TMDB_API_KEY` to the **TMDB API Read Access Token**, without a `Bearer` prefix. This variable name is retained, but the proxy uses Bearer authorization in a header, not a query-string API key. Never use a `VITE_` prefix.

Restart development after local configuration changes. No token is required for fixture tests. Missing/unauthorized/rate-limited catalogue access produces honest failure states; optional preference collection remains available. Never send credentials through chat or copy real environment contents into documentation.

## Routes and production limitations

| Route | Access |
|---|---|
| `/`, `/login`, `/register`, `/forgot-password`, `/reset-password` | Public landing/auth interfaces |
| `/admin/login` | Separate administrator interface; authority is server-controlled |
| `/admin/dashboard` | Server-verified Super Admin dashboard or restricted Moderator view |
| `/onboarding` | Fresh incomplete-member session; completed/admin sessions bypass |
| `/app/home` | Fresh completed-member session; Home inside persistent shell |
| `/app/discover`, `/app/arena`, `/app/social`, `/app/planner`, `/app/library` | Guarded boundaries, not complete modules |
| `/dev/onboarding`, `/dev/app/home`, sibling `/dev/app/*` modules, `/dev/preview`, `/dev/optics` | Development only; no production session is created; routes are gated by `import.meta.env.DEV` |

The member AuthAdapter and onboarding preference adapter are configured before React renders and call same-origin `/api` routes. The Vite proxy sends all `/api` paths to the local backend; the production Worker forwards `/api/auth/*`, `/api/admin/*` and `/api/onboarding/*` to the private backend binding. Run the backend with an explicitly local/disposable datasource and the `dev` terms fixture for development; never point an ordinary preview startup at shared Neon. Production terms remain fail-closed until the owner supplies the approved document and version. Flyway V6–V8 must be applied in order by the release operator before all current onboarding and Gmail-identity behavior is available. The administrator adapter calls `/api/admin`; host SPA history rewrites remain independently verified. See [API Contracts](API-CONTRACTS.md).

Member login and registration also require Turnstile. Local `dev` uses Cloudflare's official dummy sitekey and server test secret when no overrides are supplied; these credentials are not valid for production. Production builds must provide `VITE_TURNSTILE_SITE_KEY` as a public sitekey, while the backend runtime must receive the matching production `SHIORI_TURNSTILE_SECRET_KEY` and `SHIORI_TURNSTILE_HOSTNAME=shiori.cinema-labs.workers.dev`. Never put the secret in a Vite variable. Production registration additionally remains disabled until approved terms are supplied. Flyway V7 stores rate-limit/replay state and V8 reserves canonical Gmail registration identities; apply through the release migration procedure before deploying the matching backend. The backend trusts `CF-Connecting-IP` only behind the private Worker service binding; direct public backend ingress must remain blocked. If the deployed frontend has a Content Security Policy, allow `https://challenges.cloudflare.com` in `script-src` and `frame-src`; no CSP definition was found in this repository to edit, so the deployed response-header policy remains to be checked.

The checksum-gated Azure Run Command operator and rollback tooling are present under `backend-release/r09/` and retained as local operational tooling. Their instructions contain production resource identifiers; keep them private and review/redact before any publication. Release JARs are ignored under `backend-release/artifacts/`; never add those binaries, production configuration, Neon exports or secrets to Git. Any rehearsal uses mocked disposable inputs only and must not be treated as production execution.

## Backend

The [backend guide](../backend/README.md) describes the source in this checkout. Backend compilation is separate from frontend verification; a passing compile does not prove database connectivity, production deployment or member authentication integration. Backend Git operations remain owner-controlled.

## Repository documentation

From the root, with no documentation dependency installation:

```bash
bun run docs:check
bun run docs:test
```

The validator checks relative links/headings, map coverage, disclosure balance and owned SVG safety/structure. It does not validate external websites, optical paint or live services. See [maintenance](README.md#maintenance).
