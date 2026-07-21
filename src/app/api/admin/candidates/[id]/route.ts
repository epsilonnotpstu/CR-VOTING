import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const idSchema = z.string().min(1).max(64);

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  if (!idSchema.safeParse(id).success) {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const candidate = await prisma.candidate.findUnique({ where: { id } });
  if (!candidate) {
    return NextResponse.json({ error: "Candidate not found" }, { status: 404 });
  }

  const referencingVotes = {
    OR: [
      { crMaleCandidateId: id },
      { crFemaleCandidateId: id },
      { coCrMaleCandidateId: id },
      { coCrFemaleCandidateId: id },
    ],
  };
  const voteCount = await prisma.vote.count({ where: referencingVotes });

  const force =
    new URL(request.url).searchParams.get("force") === "1";

  // Two-step delete: the client first calls without force, gets the vote
  // count back, warns the admin, then retries with ?force=1.
  if (voteCount > 0 && !force) {
    return NextResponse.json(
      {
        error: `This candidate has ${voteCount} vote${voteCount === 1 ? "" : "s"}.`,
        voteCount,
      },
      { status: 409 }
    );
  }

  await prisma.$transaction([
    prisma.vote.deleteMany({ where: referencingVotes }),
    prisma.candidate.delete({ where: { id } }),
  ]);

  return NextResponse.json({ ok: true, deletedVotes: voteCount });
}
