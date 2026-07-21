# Deploying to Railway — Step by Step

## 0. Before you start

- Push this repo to **GitHub** (private repo recommended). Make sure `.env` is NOT committed (it's gitignored).
- **Rotate the Google client secret** if it was ever shared in plain text: Google Cloud Console → APIs & Services → Credentials → your OAuth client → "Reset secret".

## 1. Create the Railway project

1. Go to [railway.app](https://railway.app) → **New Project** → **Deploy from GitHub repo** → select this repository.
2. The first deploy will fail — that's expected, the env vars aren't set yet.

## 2. Add PostgreSQL

1. In the project canvas: **+ New** → **Database** → **Add PostgreSQL**.
2. Railway creates the database and exposes a `DATABASE_URL` on the Postgres service.

## 3. Set environment variables (web service → Variables)

| Variable | Value / how to generate |
|---|---|
| `DATABASE_URL` | Reference the Postgres plugin: `${{Postgres.DATABASE_URL}}` |
| `AUTH_SECRET` | `openssl rand -base64 32` |
| `AUTH_URL` | `https://<your-app>.up.railway.app` (your public domain, no trailing slash) |
| `GOOGLE_CLIENT_ID` | From Google Cloud Console OAuth client |
| `GOOGLE_CLIENT_SECRET` | From Google Cloud Console (the **rotated** one) |
| `ADMIN_USER` | Your chosen admin username |
| `ADMIN_PASSWORD_HASH` | `npx tsx scripts/hash-password.ts <strong-password>` → use the **raw hash** (the script's second output). Only local `.env` files need the `\$`-escaped form; Railway's dashboard does not. |
| `ADMIN_JWT_SECRET` | `openssl rand -base64 32` — must differ from `AUTH_SECRET` |
| `VOTE_VIEWER_IDS` | `2102027,2102024` (comma-separated academic IDs allowed to open Vote Details) |
| `NEXT_PUBLIC_APP_URL` | Same as `AUTH_URL` |

Notes:
- Railway injects `PORT` automatically; `next start` binds to it — nothing to configure.
- `npm run start` runs `prisma migrate deploy` before the server boots, so migrations apply on every deploy.

## 4. Configure the domain

1. Web service → **Settings → Networking → Generate Domain** (or attach a custom domain).
2. Put that exact URL into `AUTH_URL` and `NEXT_PUBLIC_APP_URL`.

## 5. Update Google Cloud Console for production

APIs & Services → Credentials → your OAuth 2.0 Client:

- **Authorized JavaScript origins:** `https://<your-app>.up.railway.app`
- **Authorized redirect URIs:** `https://<your-app>.up.railway.app/api/auth/callback/google`

(Keep the `http://localhost:3000` entries if you still want local testing.)

## 6. Deploy & seed the whitelist

1. Trigger a redeploy (Deployments → Redeploy, or push a commit). Build runs `prisma generate && next build`; start runs migrations then the server.
2. Seed the 82 students **once** against the production DB. Easiest ways:
   - **Railway CLI (recommended):**
     ```bash
     npm i -g @railway/cli
     railway login
     railway link        # select the project + web service
     railway run npx prisma db seed
     ```
   - **Or from your machine:** copy the *public* `DATABASE_URL` from the Postgres service (Connect tab) and run:
     ```bash
     DATABASE_URL="postgresql://..." npx prisma db seed
     ```
   The seed is idempotent — running it twice is safe.

## 7. Post-deploy checklist

1. Open the site → premium landing page loads over HTTPS.
2. Sign in with a whitelisted university email → lands on `/vote`.
3. Try a personal Gmail → friendly rejection page.
4. `/admin` → login works with your production credentials; wrong password 5× → rate limited.
5. Admin → add candidates in all four categories; set the real voting window (Asia/Dhaka).
6. Cast a test vote, verify it in Vote Details (requires your Google session + admin login), then change the window/candidates as needed and have the tester re-vote before the real election, or clear test votes:
   ```bash
   railway run npx prisma studio   # delete test Vote rows visually
   ```
7. Confirm `/results` shows "ফলাফল এখনো প্রকাশিত হয়নি" while voting is open.
