import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import {
  ADMIN_COOKIE,
  adminCookieOptions,
  createAdminToken,
} from "@/lib/admin-session";
import { checkRateLimit, clientIp } from "@/lib/rate-limit";

const bodySchema = z.object({
  username: z.string().min(1).max(100),
  password: z.string().min(1).max(200),
});

// Compared against when the username is wrong so both branches cost one
// bcrypt verification (timing-attack mitigation).
const DUMMY_HASH =
  "$2b$12$z7W8yjOc1pMyR602GQQwu.wUeXwqXVJ6T7/1yoeq1hcuh9o8a8Nze";

const FAILURE_DELAY_MS = 500;

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export async function POST(request: Request) {
  const ip = clientIp(request);
  const limit = checkRateLimit(`admin-login:${ip}`);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Too many attempts. Try again later." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSec) } }
    );
  }

  let parsed;
  try {
    parsed = bodySchema.safeParse(await request.json());
  } catch {
    parsed = null;
  }
  if (!parsed?.success) {
    await sleep(FAILURE_DELAY_MS);
    return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
  }

  const { username, password } = parsed.data;
  const expectedUser = process.env.ADMIN_USER;
  const expectedHash = process.env.ADMIN_PASSWORD_HASH;

  if (!expectedUser || !expectedHash) {
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }

  const userOk = username === expectedUser;
  const passOk = await bcrypt.compare(password, userOk ? expectedHash : DUMMY_HASH);

  if (!userOk || !passOk) {
    await sleep(FAILURE_DELAY_MS);
    return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
  }

  const token = await createAdminToken();
  const res = NextResponse.json({ ok: true });
  res.cookies.set(ADMIN_COOKIE, token, adminCookieOptions);
  return res;
}
