# NOBARUN — CR Election 2026

Secure CR election website for **NOBARUN** — 19th Batch, Session 2021-22, Dept. of CSE, Patuakhali Science and Technology University (PSTU).

82 whitelisted students vote in **4 categories** — **CR (Male)**, **CR (Female)**, **Co-CR (Male)**, **Co-CR (Female)** — one vote each, 4 distinct people, changeable until the deadline.

**Stack:** Next.js (App Router, TypeScript strict) · Tailwind CSS · PostgreSQL + Prisma · Auth.js v5 (Google) · bcryptjs · zod · jose

## Features

- **Student login:** Google OAuth only; server-side whitelist enforcement (`ug<ID>@cse.pstu.ac.bd` + Student table). Duplicate accounts impossible (DB unique constraints).
- **Voting (`/vote`):** Bangla instruction popup (auto-opens, reopenable via 📖 নিয়মাবলী), live countdowns, premium candidate cards with cross-category dimming, confirmation modal, success state with "ভোট পরিবর্তন করুন" — unlimited re-votes until the end time; the last vote counts.
- **Results (`/results`):** locked server-side until the end time; then animated tallies, 🏆 winner cards with confetti, gender-wise CR-priority tie-break ("টাই — পুনঃনির্বাচন প্রয়োজন" on exact ties), turnout.
- **Admin (`/admin`):** separate credential login (bcrypt + rate limit + JWT cookie), turnout dashboard, candidate management for all 4 categories (whitelist-validated with name confirmation), election timing in Asia/Dhaka, and a **double-gated Vote Details viewer** (admin session + Google session listed in `VOTE_VIEWER_IDS`).
- **Security:** see [SECURITY.md](SECURITY.md). Deployment: see [DEPLOY.md](DEPLOY.md).

## Local setup

### 1. Prerequisites

- Node.js 20.12+ (22 recommended)
- PostgreSQL running locally

### 2. Configure environment

```bash
cp .env.example .env
```

Fill in `.env`:

| Variable | How to get it |
|---|---|
| `DATABASE_URL` | Your local PostgreSQL, e.g. `postgresql://postgres@localhost:5432/cr_voting` |
| `AUTH_SECRET` | `openssl rand -base64 32` |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` | Google Cloud Console → Credentials → OAuth 2.0 Client (Web). Redirect URI: `http://localhost:3000/api/auth/callback/google` |
| `ADMIN_USER` | Any username you choose |
| `ADMIN_PASSWORD_HASH` | `npx tsx scripts/hash-password.ts your-strong-password` — paste the escaped (`\$`) line it prints |
| `ADMIN_JWT_SECRET` | `openssl rand -base64 32` (different from `AUTH_SECRET`) |
| `VOTE_VIEWER_IDS` | Academic IDs allowed to open Vote Details, e.g. `2102027,2102024` |
| `NEXT_PUBLIC_APP_URL` | `http://localhost:3000` |

### 3. Database

```bash
createdb cr_voting            # or create it via psql
npx prisma migrate dev        # apply migrations + generate client
npx prisma db seed            # seed the 82-student whitelist (idempotent)
```

### 4. Run

```bash
npm run dev
```

- `http://localhost:3000` — landing page → Google sign-in → `/vote`
- `http://localhost:3000/admin` — admin panel
- `http://localhost:3000/results` — results (locked until end time)

## Production

Follow [DEPLOY.md](DEPLOY.md) for complete Railway instructions (Postgres plugin, every env var, Google Console changes, seeding, post-deploy checklist).

## Useful scripts

```bash
npm run db:migrate      # prisma migrate dev
npm run db:seed         # seed whitelist (idempotent)
npm run db:studio       # browse DB
npm run hash-password -- <password>   # generate ADMIN_PASSWORD_HASH
```
