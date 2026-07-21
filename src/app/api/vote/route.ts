import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { computeStatus, getElectionSettings } from "@/lib/election";
import { checkRateLimit } from "@/lib/rate-limit";

const candidateId = z.string().min(1).max(64);

const bodySchema = z.object({
  crMaleCandidateId: candidateId,
  crFemaleCandidateId: candidateId,
  coCrMaleCandidateId: candidateId,
  coCrFemaleCandidateId: candidateId,
});

const SLOT_CATEGORY = {
  crMaleCandidateId: "CR_MALE",
  crFemaleCandidateId: "CR_FEMALE",
  coCrMaleCandidateId: "CO_CR_MALE",
  coCrFemaleCandidateId: "CO_CR_FEMALE",
} as const;

export async function POST(request: Request) {
  // 1. Authentication — identity comes only from the server session.
  const session = await auth();
  const email = session?.user?.email;
  if (!email) {
    return NextResponse.json(
      { error: "লগইন করা নেই। আবার লগইন করুন।" },
      { status: 401 }
    );
  }
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    return NextResponse.json(
      { error: "লগইন করা নেই। আবার লগইন করুন।" },
      { status: 401 }
    );
  }

  // 2. Rate limit per user: 10 requests / minute.
  const limit = checkRateLimit(`vote:${user.id}`, {
    max: 10,
    windowMs: 60 * 1000,
  });
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "অনেকবার চেষ্টা করা হয়েছে। একটু পরে আবার চেষ্টা করুন।" },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSec) } }
    );
  }

  // 3. Input validation.
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "অনুরোধটি সঠিক নয়।" }, { status: 400 });
  }
  const parsed = bodySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "৪টি ক্যাটাগরিতেই একজন করে প্রার্থী নির্বাচন করতে হবে।" },
      { status: 400 }
    );
  }

  // 4. Voting window — server clock only.
  const settings = await getElectionSettings();
  const status = computeStatus(settings);
  if (status !== "LIVE") {
    const message =
      status === "ENDED"
        ? "ভোটের সময় শেষ হয়ে গেছে। আর ভোট দেওয়া বা পরিবর্তন করা যাবে না।"
        : "ভোট এখনো শুরু হয়নি।";
    return NextResponse.json({ error: message }, { status: 403 });
  }

  // 5. Candidates must exist and match their slot's category.
  const slots = Object.entries(SLOT_CATEGORY) as [
    keyof typeof SLOT_CATEGORY,
    (typeof SLOT_CATEGORY)[keyof typeof SLOT_CATEGORY],
  ][];
  const ids = slots.map(([slot]) => parsed.data[slot]);
  const candidates = await prisma.candidate.findMany({
    where: { id: { in: ids } },
  });
  const byId = new Map(candidates.map((c) => [c.id, c]));

  for (const [slot, category] of slots) {
    const candidate = byId.get(parsed.data[slot]);
    if (!candidate || candidate.category !== category) {
      return NextResponse.json(
        { error: "প্রার্থী তালিকা পরিবর্তিত হয়েছে। পেজ রিফ্রেশ করে আবার চেষ্টা করুন।" },
        { status: 400 }
      );
    }
  }

  // 6. The four picks must be four distinct people.
  const people = new Set(ids.map((id) => byId.get(id)!.academicId));
  if (people.size !== 4) {
    return NextResponse.json(
      { error: "একই ব্যক্তিকে একাধিক ক্যাটাগরিতে ভোট দেওয়া যাবে না — ৪ জন আলাদা প্রার্থী নির্বাচন করুন।" },
      { status: 400 }
    );
  }

  // 7. One row per user forever — upsert on the unique userId.
  try {
    await prisma.$transaction(async (tx) => {
      await tx.vote.upsert({
        where: { userId: user.id },
        update: parsed.data,
        create: { userId: user.id, ...parsed.data },
      });
    });
  } catch {
    return NextResponse.json(
      { error: "ভোট জমা দেওয়া যায়নি। আবার চেষ্টা করুন।" },
      { status: 500 }
    );
  }

  return NextResponse.json({ ok: true });
}
