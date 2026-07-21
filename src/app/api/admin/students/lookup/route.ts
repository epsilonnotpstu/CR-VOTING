import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const querySchema = z.string().regex(/^\d{7}$/);

export async function GET(request: Request) {
  const academicId = new URL(request.url).searchParams.get("academicId") ?? "";
  if (!querySchema.safeParse(academicId).success) {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const student = await prisma.student.findUnique({
    where: { academicId },
    select: { academicId: true, name: true },
  });
  if (!student) {
    return NextResponse.json(
      { error: `ID ${academicId} is not in the NOBARUN whitelist.` },
      { status: 404 }
    );
  }
  return NextResponse.json({ student });
}
