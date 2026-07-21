import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { CandidateCategory } from "@/generated/prisma/enums";

const createSchema = z.object({
  academicId: z.string().regex(/^\d{7}$/, "Academic ID must be 7 digits"),
  category: z.enum(CandidateCategory),
});

export async function GET() {
  const candidates = await prisma.candidate.findMany({
    include: { student: { select: { name: true } } },
    orderBy: [{ category: "asc" }, { academicId: "asc" }],
  });
  return NextResponse.json({
    candidates: candidates.map((c) => ({
      id: c.id,
      academicId: c.academicId,
      name: c.student.name,
      category: c.category,
    })),
  });
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const parsed = createSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
  const { academicId, category } = parsed.data;

  const student = await prisma.student.findUnique({ where: { academicId } });
  if (!student) {
    return NextResponse.json(
      { error: `ID ${academicId} is not in the NOBARUN whitelist.` },
      { status: 404 }
    );
  }

  const existing = await prisma.candidate.findUnique({
    where: { academicId_category: { academicId, category } },
  });
  if (existing) {
    return NextResponse.json(
      { error: `${student.name} is already a candidate in this category.` },
      { status: 409 }
    );
  }

  const candidate = await prisma.candidate.create({
    data: { academicId, category },
  });

  return NextResponse.json(
    {
      candidate: {
        id: candidate.id,
        academicId,
        name: student.name,
        category,
      },
    },
    { status: 201 }
  );
}
