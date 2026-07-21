// Server-only results computation. Callers MUST gate on election end
// (computeStatus(...) === "ENDED") before invoking — tallies must never
// be produced while voting is open.
import "server-only";

import { prisma } from "@/lib/prisma";
import {
  CATEGORIES,
  CR_PRIORITY_PAIRS,
  type Category,
} from "@/lib/categories";

export type CandidateTally = {
  candidateId: string;
  academicId: string;
  name: string;
  votes: number;
  percent: number;
  isWinner: boolean;
  isTie: boolean;
};

export type CategoryResult = {
  category: Category;
  totalVotes: number;
  tallies: CandidateTally[]; // sorted descending by votes
  /** Winners after tie-break rules; 2+ entries means an exact tie. */
  winners: CandidateTally[];
  tie: boolean;
};

export type ElectionResults = {
  categories: Record<Category, CategoryResult>;
  votesCast: number;
  eligibleVoters: number;
  turnoutPercent: number;
};

const VOTE_FIELD: Record<Category, "crMaleCandidateId" | "crFemaleCandidateId" | "coCrMaleCandidateId" | "coCrFemaleCandidateId"> = {
  CR_MALE: "crMaleCandidateId",
  CR_FEMALE: "crFemaleCandidateId",
  CO_CR_MALE: "coCrMaleCandidateId",
  CO_CR_FEMALE: "coCrFemaleCandidateId",
};

export async function computeResults(): Promise<ElectionResults> {
  const [candidates, votes, eligibleVoters] = await Promise.all([
    prisma.candidate.findMany({
      include: { student: { select: { name: true } } },
    }),
    prisma.vote.findMany({
      select: {
        crMaleCandidateId: true,
        crFemaleCandidateId: true,
        coCrMaleCandidateId: true,
        coCrFemaleCandidateId: true,
      },
    }),
    prisma.student.count(),
  ]);

  const counts = new Map<string, number>();
  for (const vote of votes) {
    for (const category of CATEGORIES) {
      const id = vote[VOTE_FIELD[category]];
      counts.set(id, (counts.get(id) ?? 0) + 1);
    }
  }

  const categories = {} as Record<Category, CategoryResult>;
  for (const category of CATEGORIES) {
    const pool = candidates.filter((c) => c.category === category);
    const totalVotes = votes.length;
    const tallies: CandidateTally[] = pool
      .map((c) => ({
        candidateId: c.id,
        academicId: c.academicId,
        name: c.student.name,
        votes: counts.get(c.id) ?? 0,
        percent:
          totalVotes === 0
            ? 0
            : Math.round(((counts.get(c.id) ?? 0) / totalVotes) * 1000) / 10,
        isWinner: false,
        isTie: false,
      }))
      .sort((a, b) => b.votes - a.votes || a.academicId.localeCompare(b.academicId));

    categories[category] = {
      category,
      totalVotes,
      tallies,
      winners: [],
      tie: false,
    };
  }

  // Initial winners: top vote-getter(s) per category.
  const topOf = (r: CategoryResult, excludeAcademicId?: string) => {
    const eligible = excludeAcademicId
      ? r.tallies.filter((t) => t.academicId !== excludeAcademicId)
      : r.tallies;
    const withVotes = eligible.filter((t) => t.votes > 0);
    if (withVotes.length === 0) return [];
    const top = withVotes[0]!.votes;
    return withVotes.filter((t) => t.votes === top);
  };

  for (const category of CATEGORIES) {
    categories[category].winners = topOf(categories[category]);
  }

  // Gender-wise CR priority: if the same person tops a CR category and the
  // matching Co-CR category, they take CR and Co-CR goes to the next highest
  // (recomputed excluding that person).
  for (const { cr, coCr } of CR_PRIORITY_PAIRS) {
    const crWinners = categories[cr].winners;
    const coCrWinners = categories[coCr].winners;
    if (crWinners.length === 1 && coCrWinners.length >= 1) {
      const crPerson = crWinners[0]!.academicId;
      if (coCrWinners.some((w) => w.academicId === crPerson)) {
        categories[coCr].winners = topOf(categories[coCr], crPerson);
      }
    }
  }

  for (const category of CATEGORIES) {
    const result = categories[category];
    result.tie = result.winners.length > 1;
    for (const winner of result.winners) {
      const tally = result.tallies.find(
        (t) => t.candidateId === winner.candidateId
      );
      if (tally) {
        tally.isWinner = true;
        tally.isTie = result.tie;
      }
    }
    // keep the winners array pointing at the flagged tally objects
    result.winners = result.tallies.filter((t) => t.isWinner);
  }

  return {
    categories,
    votesCast: votes.length,
    eligibleVoters,
    turnoutPercent:
      eligibleVoters === 0
        ? 0
        : Math.round((votes.length / eligibleVoters) * 1000) / 10,
  };
}
