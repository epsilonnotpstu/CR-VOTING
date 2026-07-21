import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const idSchema = z.string().min(1).max(64);

export async function DELETE(
  _request: Request,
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

  try {
    await prisma.candidate.delete({ where: { id } });
  } catch {
    // onDelete: Restrict — votes already reference this candidate
    return NextResponse.json(
      { error: "Cannot remove: this candidate already has votes." },
      { status: 409 }
    );
  }

  return NextResponse.json({ ok: true });
}
