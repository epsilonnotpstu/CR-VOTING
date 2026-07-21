import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { fromDhakaInputValue } from "@/lib/election";

// Values come from datetime-local inputs, entered in Asia/Dhaka time.
const bodySchema = z.object({
  startTime: z.string().regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/),
  endTime: z.string().regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/),
});

export async function PUT(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const parsed = bodySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const startTime = fromDhakaInputValue(parsed.data.startTime);
  const endTime = fromDhakaInputValue(parsed.data.endTime);

  if (Number.isNaN(startTime.getTime()) || Number.isNaN(endTime.getTime())) {
    return NextResponse.json({ error: "Invalid date" }, { status: 400 });
  }
  if (endTime <= startTime) {
    return NextResponse.json(
      { error: "End time must be after start time." },
      { status: 400 }
    );
  }

  const settings = await prisma.electionSettings.upsert({
    where: { id: 1 },
    update: { startTime, endTime },
    create: { id: 1, startTime, endTime },
  });

  return NextResponse.json({
    settings: {
      startTime: settings.startTime.toISOString(),
      endTime: settings.endTime.toISOString(),
    },
  });
}
