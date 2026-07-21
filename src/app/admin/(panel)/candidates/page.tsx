import { prisma } from "@/lib/prisma";
import { CandidateManager } from "@/components/admin/candidate-manager";

export const dynamic = "force-dynamic";
export const metadata = { title: "Candidates" };

export default async function CandidatesPage() {
  const candidates = await prisma.candidate.findMany({
    include: { student: { select: { name: true } } },
    orderBy: [{ category: "asc" }, { academicId: "asc" }],
  });

  return (
    <div className="animate-rise">
      <h1 className="text-xl font-bold">Candidates</h1>
      <p className="text-sm text-ink-muted">
        Add candidates by academic ID — only whitelisted NOBARUN students are
        accepted.
      </p>

      <CandidateManager
        initial={candidates.map((c) => ({
          id: c.id,
          academicId: c.academicId,
          name: c.student.name,
          category: c.category,
        }))}
      />
    </div>
  );
}
