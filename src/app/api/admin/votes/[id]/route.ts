import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { isAuthorizedVoteViewer } from "@/lib/vote-viewer";

const idSchema = z.string().min(1).max(64);

// Admin session is enforced by the proxy for all /api/admin/* routes.
// Deleting a vote additionally requires an authorized Google session,
// same double gate as viewing vote details.
export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!(await isAuthorizedVoteViewer())) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await params;
  if (!idSchema.safeParse(id).success) {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const vote = await prisma.vote.findUnique({ where: { id } });
  if (!vote) {
    return NextResponse.json({ error: "Vote not found" }, { status: 404 });
  }

  await prisma.vote.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
