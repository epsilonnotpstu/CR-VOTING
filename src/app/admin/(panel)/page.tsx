import { prisma } from "@/lib/prisma";
import {
  computeStatus,
  formatDhaka,
  getElectionSettings,
} from "@/lib/election";
import { StatusBadge } from "@/components/admin/status-badge";
import { ResetElectionButton } from "@/components/admin/election-reset";

export const dynamic = "force-dynamic";

export default async function AdminDashboard() {
  const [totalStudents, registeredUsers, votesCast, candidateCount, settings] =
    await Promise.all([
      prisma.student.count(),
      prisma.user.count(),
      prisma.vote.count(),
      prisma.candidate.count(),
      getElectionSettings(),
    ]);

  const status = computeStatus(settings);
  const turnout =
    totalStudents === 0 ? 0 : Math.round((votesCast / totalStudents) * 1000) / 10;

  const stats = [
    { label: "Eligible voters", value: totalStudents },
    { label: "Registered accounts", value: registeredUsers },
    { label: "Votes cast", value: votesCast },
    { label: "Candidates", value: candidateCount },
  ];

  return (
    <div className="animate-rise">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold">Dashboard</h1>
          <p className="text-sm text-ink-muted">Election overview</p>
        </div>
        <StatusBadge status={status} />
      </div>

      <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map((s) => (
          <div
            key={s.label}
            className="rounded-xl border border-line bg-surface-2/60 p-4"
          >
            <p className="text-xs text-ink-muted">{s.label}</p>
            <p className="mt-1 text-2xl font-bold tabular-nums">{s.value}</p>
          </div>
        ))}
      </div>

      <div className="mt-6 rounded-xl border border-line bg-surface-2/60 p-5">
        <div className="flex items-baseline justify-between">
          <h2 className="text-sm font-semibold">Turnout</h2>
          <p className="text-sm text-ink-muted">
            <span className="font-semibold text-ink tabular-nums">
              {votesCast}
            </span>{" "}
            of {totalStudents} voters · {turnout}%
          </p>
        </div>
        <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-surface-3">
          <div
            className="h-full rounded-full bg-gradient-to-r from-electric-deep to-emerald-glow transition-all duration-700"
            style={{ width: `${Math.min(turnout, 100)}%` }}
          />
        </div>
      </div>

      <div className="mt-6 rounded-xl border border-line bg-surface-2/60 p-5">
        <h2 className="text-sm font-semibold">Voting window (Dhaka time)</h2>
        {settings ? (
          <p className="mt-2 text-sm text-ink-muted">
            {formatDhaka(settings.startTime)} —{" "}
            {formatDhaka(settings.endTime)}
          </p>
        ) : (
          <p className="mt-2 text-sm text-ink-muted">
            Not configured yet. Set it in Election Timing.
          </p>
        )}
      </div>

      <div className="mt-6 rounded-xl border border-rose-400/30 bg-rose-500/5 p-5">
        <h2 className="text-sm font-semibold text-rose-300">Danger zone</h2>
        <p className="mt-2 text-sm text-ink-muted">
          Reset the election: deletes <strong>all votes</strong> and clears the{" "}
          <strong>voting window</strong>. Candidates and registered accounts
          are kept. Use this to wipe a previous/test election before starting
          a new one — voters will be able to vote again once a new window is
          set.
        </p>
        <div className="mt-4">
          <ResetElectionButton votesCast={votesCast} />
        </div>
      </div>
    </div>
  );
}
