import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { BrandFooter, BrandHeader } from "@/components/brand";
import { Countdown } from "@/components/vote/countdown";
import { Avatar } from "@/components/vote/candidate-card";
import { computeStatus, getElectionSettings } from "@/lib/election";
import { computeResults, type CategoryResult } from "@/lib/results";
import { CATEGORIES, CATEGORY_LABELS_BN, GROUPS } from "@/lib/categories";

export const dynamic = "force-dynamic";
export const metadata = { title: "ফলাফল" };

const CONFETTI_COLORS = ["#38bdf8", "#34d399", "#fbbf24", "#f472b6", "#a78bfa"];

function Confetti() {
  const pieces = Array.from({ length: 28 }, (_, i) => ({
    left: `${(i * 37) % 100}%`,
    delay: `${((i * 13) % 20) / 10}s`,
    color: CONFETTI_COLORS[i % CONFETTI_COLORS.length]!,
  }));
  return (
    <div
      className="pointer-events-none absolute inset-x-0 top-0 h-36 overflow-hidden"
      aria-hidden
    >
      {pieces.map((p, i) => (
        <span
          key={i}
          className="confetti-piece"
          style={{
            left: p.left,
            animationDelay: p.delay,
            backgroundColor: p.color,
          }}
        />
      ))}
    </div>
  );
}

function WinnerCard({ result }: { result: CategoryResult }) {
  if (result.winners.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-line p-4 text-center">
        <p className="font-bengali text-sm text-ink-muted">
          কোনো ভোট পড়েনি
        </p>
      </div>
    );
  }
  return (
    <div className="relative overflow-hidden rounded-xl border border-amber-400/40 bg-gradient-to-br from-amber-500/10 via-surface-2/60 to-emerald-500/10 p-4 shadow-lg shadow-amber-500/10">
      <Confetti />
      <div className="relative space-y-3">
        {result.winners.map((w) => (
          <div key={w.candidateId} className="flex items-center gap-3">
            <span className="text-2xl" aria-hidden>
              🏆
            </span>
            <Avatar name={w.name} academicId={w.academicId} />
            <div className="min-w-0 flex-1">
              <p className="truncate text-base font-bold">{w.name}</p>
              <p className="text-xs text-ink-muted">
                ID: {w.academicId} · {w.votes} ভোট
              </p>
            </div>
          </div>
        ))}
        {result.tie && (
          <p className="font-bengali rounded-lg border border-amber-400/40 bg-amber-500/10 px-3 py-1.5 text-xs font-semibold text-amber-300">
            টাই — পুনঃনির্বাচন প্রয়োজন
          </p>
        )}
      </div>
    </div>
  );
}

function TallyList({ result }: { result: CategoryResult }) {
  return (
    <ul className="mt-3 space-y-2">
      {result.tallies.map((t) => (
        <li
          key={t.candidateId}
          className={`rounded-xl border p-3 ${
            t.isWinner
              ? "border-emerald-400/40 bg-emerald-500/5"
              : "border-line bg-surface-2/60"
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <p className="truncate text-sm font-semibold">
              {t.name}
              <span className="ml-2 text-xs font-normal text-ink-muted">
                {t.academicId}
              </span>
            </p>
            <p className="shrink-0 text-sm font-bold tabular-nums">
              {t.votes}{" "}
              <span className="text-xs font-normal text-ink-muted">
                ({t.percent}%)
              </span>
            </p>
          </div>
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-surface-3">
            <div
              className={`animate-bar h-full rounded-full ${
                t.isWinner
                  ? "bg-gradient-to-r from-amber-400 to-emerald-400"
                  : "bg-gradient-to-r from-electric-deep to-electric"
              }`}
              style={{ "--w": `${t.percent}%` } as React.CSSProperties}
            />
          </div>
        </li>
      ))}
      {result.tallies.length === 0 && (
        <li className="font-bengali rounded-xl border border-dashed border-line px-3 py-5 text-center text-xs text-ink-muted">
          এই ক্যাটাগরিতে কোনো প্রার্থী ছিল না
        </li>
      )}
    </ul>
  );
}

export default async function ResultsPage() {
  const session = await auth();
  if (!session?.user) redirect("/");

  const settings = await getElectionSettings();
  const status = computeStatus(settings);

  // Server-side gate: tallies are computed ONLY after the election ends.
  if (status !== "ENDED") {
    return (
      <div className="circuit-bg flex min-h-dvh flex-col">
        <BrandHeader />
        <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col items-center justify-center px-4 py-14">
          <div className="glass animate-rise w-full max-w-md rounded-2xl p-8 text-center">
            <p className="text-3xl">🔒</p>
            <h1 className="font-bengali mt-3 text-xl font-bold">
              ফলাফল এখনো প্রকাশিত হয়নি
            </h1>
            <p className="font-bengali mt-2 text-sm text-ink-muted">
              ভোটের সময় শেষ হলে ফলাফল স্বয়ংক্রিয়ভাবে এখানে প্রকাশিত হবে।
            </p>
            {settings && status === "LIVE" && (
              <div className="mt-6">
                <Countdown
                  targetIso={settings.endTime.toISOString()}
                  labelBn="ভোট শেষ হতে বাকি"
                />
              </div>
            )}
            <a
              href="/vote"
              className="font-bengali mt-6 inline-block rounded-xl bg-gradient-to-r from-electric-deep to-emerald-glow/80 px-5 py-2.5 text-sm font-semibold text-white transition hover:-translate-y-0.5"
            >
              ভোট পেজে ফিরে যান
            </a>
          </div>
        </main>
        <BrandFooter />
      </div>
    );
  }

  const results = await computeResults();

  return (
    <div className="circuit-bg flex min-h-dvh flex-col">
      <BrandHeader />
      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-10 sm:px-6">
        <div className="animate-rise text-center">
          <h1 className="text-3xl font-extrabold sm:text-4xl">
            <span className="text-gradient font-bengali">নির্বাচনের ফলাফল</span>
          </h1>
          <p className="font-bengali mt-2 text-sm text-ink-muted">
            মোট ভোট: {results.votesCast} / {results.eligibleVoters} · উপস্থিতি{" "}
            {results.turnoutPercent}%
          </p>
        </div>

        <div className="mt-10 space-y-12">
          {GROUPS.map((group) => (
            <section key={group.key} className="animate-rise-delayed">
              <h2 className="font-bengali text-2xl font-bold">
                {group.labelEn} ফলাফল
              </h2>
              <div className="mt-4 grid gap-6 md:grid-cols-2">
                {group.categories.map((cat) => {
                  const result = results.categories[cat];
                  return (
                    <div key={cat}>
                      <h3 className="font-bengali mb-3 text-sm font-semibold text-ink-muted">
                        {CATEGORY_LABELS_BN[cat]}
                      </h3>
                      <WinnerCard result={result} />
                      <TallyList result={result} />
                    </div>
                  );
                })}
              </div>
            </section>
          ))}
        </div>

        {CATEGORIES.every(
          (c) => results.categories[c].tallies.length === 0
        ) && (
          <p className="font-bengali mt-10 text-center text-sm text-ink-muted">
            কোনো প্রার্থী ছিল না।
          </p>
        )}
      </main>
      <BrandFooter />
    </div>
  );
}
