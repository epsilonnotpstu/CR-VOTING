import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAuthorizedVoteViewer } from "@/lib/vote-viewer";

// Admin session is enforced by the proxy for all /api/admin/* routes.
// This endpoint additionally requires an authorized Google session.
export async function GET() {
  if (!(await isAuthorizedVoteViewer())) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const votes = await prisma.vote.findMany({
    include: {
      user: { select: { name: true, academicId: true } },
      crMaleCandidate: { include: { student: { select: { name: true } } } },
      crFemaleCandidate: { include: { student: { select: { name: true } } } },
      coCrMaleCandidate: { include: { student: { select: { name: true } } } },
      coCrFemaleCandidate: { include: { student: { select: { name: true } } } },
    },
    orderBy: { updatedAt: "desc" },
  });

  return NextResponse.json({
    votes: votes.map((v) => ({
      voterName: v.user.name,
      voterAcademicId: v.user.academicId,
      crMale: v.crMaleCandidate.student.name,
      crFemale: v.crFemaleCandidate.student.name,
      coCrMale: v.coCrMaleCandidate.student.name,
      coCrFemale: v.coCrFemaleCandidate.student.name,
      updatedAt: v.updatedAt.toISOString(),
    })),
  });
}
