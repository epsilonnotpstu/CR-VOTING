import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { BrandFooter, BrandHeader } from "@/components/brand";
import { VoteFlow, type Selections } from "@/components/vote/vote-flow";
import { prisma } from "@/lib/prisma";
import { computeStatus, getElectionSettings } from "@/lib/election";
import type { Category } from "@/lib/categories";

export const dynamic = "force-dynamic";
export const metadata = { title: "ভোট দিন" };

export default async function VotePage() {
  const session = await auth();
  if (!session?.user?.email) redirect("/");

  const settings = await getElectionSettings();
  const status = computeStatus(settings);
  if (status === "ENDED") redirect("/results");

  const [user, candidates] = await Promise.all([
    prisma.user.findUnique({
      where: { email: session.user.email },
      include: { vote: true },
    }),
    prisma.candidate.findMany({
      include: { student: { select: { name: true } } },
      orderBy: [{ category: "asc" }, { academicId: "asc" }],
    }),
  ]);
  if (!user) redirect("/");

  const initialSelections: Selections | null = user.vote
    ? {
        CR_MALE: user.vote.crMaleCandidateId,
        CR_FEMALE: user.vote.crFemaleCandidateId,
        CO_CR_MALE: user.vote.coCrMaleCandidateId,
        CO_CR_FEMALE: user.vote.coCrFemaleCandidateId,
      }
    : null;

  const targetIso =
    status === "LIVE"
      ? (settings?.endTime.toISOString() ?? null)
      : (settings?.startTime.toISOString() ?? null);

  return (
    <div className="circuit-bg flex min-h-dvh flex-col">
      <BrandHeader />
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-8 sm:px-6">
        <VoteFlow
          status={status === "LIVE" ? "LIVE" : "NOT_STARTED"}
          targetIso={targetIso}
          candidates={candidates.map((c) => ({
            id: c.id,
            academicId: c.academicId,
            name: c.student.name,
            category: c.category as Category,
          }))}
          initialSelections={initialSelections}
          hasVoted={user.vote !== null}
          student={{ name: user.name, academicId: user.academicId }}
        />
      </main>
      <BrandFooter />
    </div>
  );
}
