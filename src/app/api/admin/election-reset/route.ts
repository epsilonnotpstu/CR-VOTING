import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// Wipes the previous election: all votes + the voting window. Candidates
// and registered user accounts are kept. Admin session is enforced by the
// proxy for all /api/admin/* routes.
export async function POST() {
  const [{ count: deletedVotes }] = await prisma.$transaction([
    prisma.vote.deleteMany(),
    prisma.electionSettings.deleteMany(),
  ]);

  return NextResponse.json({ ok: true, deletedVotes });
}
