import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { formatDhaka } from "@/lib/election";
import { isAuthorizedVoteViewer } from "@/lib/vote-viewer";
import {
  DeleteAllVotesButton,
  DeleteVoteButton,
} from "@/components/admin/vote-actions";

export const dynamic = "force-dynamic";
export const metadata = { title: "Vote Details" };

export default async function VoteDetailsPage() {
  const authorized = await isAuthorizedVoteViewer();

  if (!authorized) {
    return (
      <div className="animate-rise">
        <h1 className="text-xl font-bold">Vote Details</h1>
        <div className="mt-6 rounded-xl border border-amber-400/30 bg-amber-500/10 p-6">
          <p className="text-sm font-semibold text-amber-300">
            Restricted section
          </p>
          <p className="font-bengali mt-2 text-sm leading-relaxed text-ink-muted">
            এই অংশ শুধুমাত্র নির্দিষ্ট ব্যক্তিদের জন্য। এটি দেখতে হলে admin
            login-এর পাশাপাশি আপনার নিজের university Google account দিয়েও লগইন
            থাকতে হবে, এবং আপনার academic ID অনুমোদিত তালিকায় (VOTE_VIEWER_IDS)
            থাকতে হবে।
          </p>
          <Link
            href="/"
            className="mt-4 inline-block rounded-xl border border-line px-4 py-2 text-sm font-medium text-ink-muted transition hover:border-electric/50 hover:text-sky-300"
          >
            Go to home page to sign in with Google
          </Link>
        </div>
      </div>
    );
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

  return (
    <div className="animate-rise">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold">Vote Details</h1>
          <p className="text-sm text-ink-muted">
            Who voted for whom — visible only to authorized viewers.{" "}
            {votes.length} vote{votes.length === 1 ? "" : "s"} recorded.
          </p>
        </div>
        <DeleteAllVotesButton count={votes.length} />
      </div>

      <div className="mt-6 overflow-x-auto rounded-xl border border-line bg-surface-2/60">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead>
            <tr className="border-b border-line text-xs text-ink-muted">
              <th className="px-4 py-3 font-medium">Voter</th>
              <th className="px-4 py-3 font-medium">CR (Male)</th>
              <th className="px-4 py-3 font-medium">CR (Female)</th>
              <th className="px-4 py-3 font-medium">Co-CR (Male)</th>
              <th className="px-4 py-3 font-medium">Co-CR (Female)</th>
              <th className="px-4 py-3 font-medium">Last updated (Dhaka)</th>
              <th className="px-4 py-3 font-medium"></th>
            </tr>
          </thead>
          <tbody>
            {votes.length === 0 && (
              <tr>
                <td
                  colSpan={7}
                  className="px-4 py-8 text-center text-xs text-ink-muted"
                >
                  No votes cast yet.
                </td>
              </tr>
            )}
            {votes.map((v) => (
              <tr
                key={v.id}
                className="border-b border-line/50 last:border-b-0"
              >
                <td className="px-4 py-3">
                  <p className="font-semibold">{v.user.name}</p>
                  <p className="text-xs text-ink-muted">{v.user.academicId}</p>
                </td>
                <td className="px-4 py-3">{v.crMaleCandidate.student.name}</td>
                <td className="px-4 py-3">{v.crFemaleCandidate.student.name}</td>
                <td className="px-4 py-3">{v.coCrMaleCandidate.student.name}</td>
                <td className="px-4 py-3">
                  {v.coCrFemaleCandidate.student.name}
                </td>
                <td className="px-4 py-3 text-xs text-ink-muted">
                  {formatDhaka(v.updatedAt)}
                </td>
                <td className="px-4 py-3 text-right">
                  <DeleteVoteButton voteId={v.id} voterName={v.user.name} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
