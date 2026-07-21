# Security Overview — NOBARUN CR Election 2026

Every protection implemented in this codebase, grouped by attack class.

## Authentication & identity

- **Students:** Google OAuth only (Auth.js v5). No passwords, no signup forms. The `signIn` callback ([src/auth.ts](src/auth.ts)) enforces server-side:
  1. email matches `^ug(\d{7})@cse\.pstu\.ac\.bd$`;
  2. the extracted academic ID exists in the seeded `Student` whitelist (single source of truth — no prefix assumptions);
  3. rejected accounts get a generic friendly error page, no detail leakage.
- **Duplicate accounts impossible:** `User.academicId` and `User.email` are `UNIQUE` at the database level.
- **Sessions:** JWT strategy, httpOnly cookies, `sameSite=lax`, `secure` in production, 24 h max age.
- **Admin:** separate credential system — `ADMIN_USER` + bcrypt `ADMIN_PASSWORD_HASH` from env (never plain text), compared with `bcrypt.compare`. A dummy-hash comparison runs when the username is wrong so both failure paths cost one bcrypt verification (timing-attack mitigation), plus a constant ~500 ms delay on failure. On success a signed JWT (HS256, `jose`, 8 h expiry, dedicated `ADMIN_JWT_SECRET`) is set in a separate `admin_session` httpOnly cookie.

## Authorization

- **Route protection:** [src/proxy.ts](src/proxy.ts) verifies the admin JWT for every `/admin/*` page and `/api/admin/*` route (except login). Pages redirect to `/admin/login`; APIs return 401. The admin layout re-verifies the cookie server-side (defense in depth).
- **Vote identity is never client-supplied:** `POST /api/vote` derives the voter exclusively from the server session; the request body carries only candidate IDs (prevents IDOR / voting on someone's behalf).
- **Vote Details (who-voted-for-whom) is double-gated:** requires a valid admin session (proxy) **and** a Google session whose academicId is in `VOTE_VIEWER_IDS` ([src/lib/vote-viewer.ts](src/lib/vote-viewer.ts)). This data appears in no other API response, page props, or client bundle.
- **Results embargo:** tallies are computed only inside the `/results` server page after `computeStatus(...) === "ENDED"` using the server clock. There is no results API at all, so counts cannot leak before the end time. [src/lib/results.ts](src/lib/results.ts) is `server-only`.

## Vote integrity

- **One vote row per student, forever:** `Vote.userId` is `UNIQUE`; submissions upsert that row inside a transaction, so double-voting is impossible even under parallel requests.
- Server-side re-validation of every ballot: election window (server clock, Asia/Dhaka source of truth stored as UTC), all four candidates exist, each matches its slot's category, and the four picks are four distinct people (by academic ID).
- Candidates with recorded votes cannot be deleted (`onDelete: Restrict`).

## Input handling & injection

- **zod validation** on every API route body/query before any use.
- **Prisma only** — parameterized queries, no raw SQL anywhere (SQLi-safe).
- **XSS:** no `dangerouslySetInnerHTML` anywhere; all user-derived strings rendered as React text nodes; CSP restricts sources.

## Abuse resistance

- Admin login: 5 attempts / IP / 15 min (in-memory, single instance).
- Vote submission: 10 requests / user / minute.
- Generic error messages everywhere — no stack traces or internals reach clients.

## Transport & headers ([next.config.ts](next.config.ts))

- `X-Frame-Options: DENY`, `frame-ancestors 'none'` (clickjacking).
- `X-Content-Type-Options: nosniff`.
- `Referrer-Policy: strict-origin-when-cross-origin`.
- `Permissions-Policy: camera=(), microphone=(), geolocation=()`.
- CSP: `default-src 'self'`; no `unsafe-eval` in production; images only from self/data/Google avatars; `form-action 'self'`; `object-src 'none'`.
- `poweredByHeader: false`.

## Secrets & configuration

- All secrets server-side only; nothing sensitive is prefixed `NEXT_PUBLIC_`.
- `.env` is gitignored; `.env.example` documents every variable without values.
- Admin password stored only as bcrypt hash; helper `scripts/hash-password.ts` prints an env-escaped hash.
- Recommendation (noted to the owner): rotate the Google client secret before production, since it was shared in plain text during setup.

## Search engines

- `robots.txt` disallows everything; global `noindex, nofollow` metadata.

## Dependency status

- `npm audit` (2026-07-21): 0 critical, 0 high. 2 *moderate* advisories against the `postcss` copy bundled inside Next.js itself; the only "fix" npm offers is downgrading Next to v9, which is not applicable. Not exploitable here (no untrusted CSS is stringified). Revisit on the next Next.js upgrade.

## Known scale assumptions

- Rate limiters are in-memory — correct for a single Railway instance at 82-voter scale; swap for Redis if ever horizontally scaled.
