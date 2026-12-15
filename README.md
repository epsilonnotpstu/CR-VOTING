# NOBARUN — CR Election 2026

> Secure, whitelist-only online voting for the Class Representative (CR) election of **NOBARUN** — 19th Batch, Session 2021-22, Dept. of CSE, Patuakhali Science and Technology University (PSTU).

![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Prisma_7-4169E1?logo=postgresql&logoColor=white)
![Auth.js](https://img.shields.io/badge/Auth.js-v5-purple)

## Overview

82 whitelisted students vote in **4 categories** — **CR (Male)**, **CR (Female)**, **Co-CR (Male)** and **Co-CR (Female)** — one vote each, for 4 distinct people. A ballot can be changed any number of times until the deadline; the last submission counts. Results stay locked on the server until the voting window closes.

## Features

- **Student login:** Google OAuth only; server-side whitelist enforcement (`ug<ID>@cse.pstu.ac.bd` + `Student` table). Duplicate accounts are impossible (database unique constraints).
- **Voting (`/vote`):** Bangla instruction popup (auto-opens, reopenable via 📖 নিয়মাবলী), live countdowns, candidate cards with cross-category dimming, confirmation modal, and a success state with "ভোট পরিবর্তন করুন" — unlimited re-votes until the end time; the last vote counts.
- **Results (`/results`):** locked server-side until the end time; then animated tallies, 🏆 winner cards with confetti, gender-wise CR-priority tie-break ("টাই — পুনঃনির্বাচন প্রয়োজন" on exact ties) and turnout.
- **Admin (`/admin`):** separate credential login (bcrypt + rate limit + JWT cookie), turnout dashboard, candidate management for all 4 categories (whitelist-validated with name confirmation), election timing in Asia/Dhaka, election reset, and a **double-gated Vote Details viewer** (admin session + a Google session listed in `VOTE_VIEWER_IDS`).
- **Security:** CSP and hardened headers, zod validation on every API route, Prisma-only queries, rate limiting, `noindex` everywhere — see [SECURITY.md](SECURITY.md).
- **Deployment:** Railway-ready — see [DEPLOY.md](DEPLOY.md).

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 16 (App Router), React 19, TypeScript (strict) |
| Styling | Tailwind CSS 4 |
| Database | PostgreSQL + Prisma 7 (`@prisma/adapter-pg`) |
| Student auth | Auth.js v5 (`next-auth`) with Google provider |
| Admin auth | bcryptjs + `jose` (HS256 JWT in an httpOnly cookie) |
| Validation | zod |

## Project Structure

```text
CR-VOTING/
├── prisma/
│   ├── schema.prisma        # Student, User, Candidate, Vote, ElectionSettings
│   ├── migrations/
│   └── seed.ts              # 82-student whitelist (idempotent)
├── scripts/
│   └── hash-password.ts     # generates ADMIN_PASSWORD_HASH
├── src/
│   ├── app/
│   │   ├── page.tsx         # landing page + Google sign-in
│   │   ├── vote/            # ballot
│   │   ├── results/         # embargoed results
│   │   ├── admin/           # admin login + panel (candidates, timing, votes)
│   │   └── api/             # vote, admin and Auth.js route handlers
│   ├── components/          # brand, vote/*, admin/*
│   ├── lib/                 # election timing, results, rate limit, sessions, prisma
│   ├── auth.ts              # Auth.js config + whitelist signIn callback
│   └── proxy.ts             # admin route protection
├── DEPLOY.md
└── SECURITY.md
```

## Getting Started

### 1. Prerequisites

- Node.js 20.12+ (22 recommended)
- PostgreSQL running locally
- A Google Cloud OAuth 2.0 Client (Web)

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment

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

In production, `AUTH_URL` must also be set to the public domain (see [DEPLOY.md](DEPLOY.md)).

### 4. Database

```bash
createdb cr_voting            # or create it via psql
npx prisma migrate dev        # apply migrations + generate client
npx prisma db seed            # seed the 82-student whitelist (idempotent)
```

### 5. Run

```bash
npm run dev
```

- `http://localhost:3000` — landing page → Google sign-in → `/vote`
- `http://localhost:3000/admin` — admin panel
- `http://localhost:3000/results` — results (locked until the end time)

## Useful Scripts

```bash
npm run dev             # development server
npm run build           # prisma generate && next build
npm run start           # prisma migrate deploy && next start
npm run lint            # eslint
npm run db:migrate      # prisma migrate dev
npm run db:seed         # seed whitelist (idempotent)
npm run db:studio       # browse DB
npm run hash-password -- <password>   # generate ADMIN_PASSWORD_HASH
```

## Production

Follow [DEPLOY.md](DEPLOY.md) for complete Railway instructions (Postgres plugin, every env var, Google Console changes, seeding, post-deploy checklist).

## Security

All implemented protections (authentication, authorization, vote integrity, input handling, rate limiting, headers, secrets handling) are documented in [SECURITY.md](SECURITY.md).

## License

Proprietary — all rights reserved. This repository is private.

## Author

**Md. Afridi Alom Pranto** — Dept. of CSE, Patuakhali Science and Technology University (PSTU)
GitHub: [@epsilonnotpstu](https://github.com/epsilonnotpstu)
