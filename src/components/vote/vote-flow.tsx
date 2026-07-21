"use client";

import { signOut } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import {
  CATEGORIES,
  CATEGORY_LABELS_BN,
  GROUPS,
  type Category,
} from "@/lib/categories";
import { Avatar, CandidateCard } from "./candidate-card";
import { Countdown } from "./countdown";
import { InstructionsModal } from "./instructions-modal";

export type VoteCandidate = {
  id: string;
  academicId: string;
  name: string;
  category: Category;
};

export type Selections = Record<Category, string | null>;

const SLOT_KEYS: Record<Category, string> = {
  CR_MALE: "crMaleCandidateId",
  CR_FEMALE: "crFemaleCandidateId",
  CO_CR_MALE: "coCrMaleCandidateId",
  CO_CR_FEMALE: "coCrFemaleCandidateId",
};

const SEEN_KEY = "nobarun-rules-seen";

export function VoteFlow({
  status,
  targetIso,
  candidates,
  initialSelections,
  hasVoted,
  student,
}: {
  status: "NOT_STARTED" | "LIVE";
  targetIso: string | null;
  candidates: VoteCandidate[];
  initialSelections: Selections | null;
  hasVoted: boolean;
  student: { name: string; academicId: string };
}) {
  const router = useRouter();
  const [selections, setSelections] = useState<Selections>(
    initialSelections ?? {
      CR_MALE: null,
      CR_FEMALE: null,
      CO_CR_MALE: null,
      CO_CR_FEMALE: null,
    }
  );
  const [view, setView] = useState<"ballot" | "success">(
    hasVoted ? "success" : "ballot"
  );
  const [rulesOpen, setRulesOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Mandatory popup: auto-open once per browser session.
  useEffect(() => {
    const timer = setTimeout(() => {
      if (!sessionStorage.getItem(SEEN_KEY)) setRulesOpen(true);
    }, 0);
    return () => clearTimeout(timer);
  }, []);
  const closeRules = () => {
    sessionStorage.setItem(SEEN_KEY, "1");
    setRulesOpen(false);
  };

  const byId = useMemo(
    () => new Map(candidates.map((c) => [c.id, c])),
    [candidates]
  );

  /** academicIds picked in any category → for cross-category dimming. */
  const pickedPeople = useMemo(() => {
    const map = new Map<string, Category>();
    for (const cat of CATEGORIES) {
      const id = selections[cat];
      if (id) {
        const c = byId.get(id);
        if (c) map.set(c.academicId, cat);
      }
    }
    return map;
  }, [selections, byId]);

  const complete = CATEGORIES.every((c) => selections[c] !== null);

  function toggle(cat: Category, candidate: VoteCandidate) {
    setError(null);
    setSelections((prev) => {
      if (prev[cat] === candidate.id) return { ...prev, [cat]: null };
      return { ...prev, [cat]: candidate.id };
    });
  }

  async function submit() {
    setBusy(true);
    setError(null);
    try {
      const body: Record<string, string> = {};
      for (const cat of CATEGORIES) body[SLOT_KEYS[cat]] = selections[cat]!;
      const res = await fetch("/api/vote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = (await res.json().catch(() => null)) as {
        error?: string;
      } | null;
      if (res.ok) {
        setConfirmOpen(false);
        setView("success");
        router.refresh();
      } else {
        setConfirmOpen(false);
        setError(data?.error ?? "ভোট জমা দেওয়া যায়নি। আবার চেষ্টা করুন।");
      }
    } catch {
      setConfirmOpen(false);
      setError("ভোট জমা দেওয়া যায়নি। ইন্টারনেট সংযোগ দেখে আবার চেষ্টা করুন।");
    } finally {
      setBusy(false);
    }
  }

  const pickOf = (cat: Category) => {
    const id = selections[cat];
    return id ? (byId.get(id) ?? null) : null;
  };

  return (
    <>
      {/* User bar */}
      <div className="glass mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl px-4 py-3">
        <div className="flex items-center gap-3">
          <Avatar name={student.name} academicId={student.academicId} size="sm" />
          <div>
            <p className="text-sm font-semibold leading-tight">{student.name}</p>
            <p className="text-xs text-ink-muted">ID: {student.academicId}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setRulesOpen(true)}
            className="font-bengali rounded-lg border border-line px-3 py-1.5 text-xs font-medium text-ink-muted transition hover:border-electric/50 hover:text-sky-300"
          >
            📖 নিয়মাবলী
          </button>
          <button
            type="button"
            onClick={() => signOut({ callbackUrl: "/" })}
            className="rounded-lg border border-line px-3 py-1.5 text-xs font-medium text-ink-muted transition hover:border-rose-400/40 hover:text-rose-300"
          >
            Sign out
          </button>
        </div>
      </div>

      {targetIso && (
        <div className="mb-8">
          <Countdown
            targetIso={targetIso}
            labelBn={
              status === "LIVE" ? "ভোট শেষ হতে বাকি" : "ভোট শুরু হতে বাকি"
            }
          />
        </div>
      )}

      {status === "NOT_STARTED" ? (
        <div className="animate-rise">
          <div className="glass rounded-2xl p-8 text-center">
            <p className="text-3xl">🗳️</p>
            <h1 className="font-bengali mt-3 text-xl font-bold">
              ভোট এখনো শুরু হয়নি
            </h1>
            <p className="font-bengali mt-2 text-sm text-ink-muted">
              নির্ধারিত সময়ে এই পেজেই ভোট দেওয়ার সুযোগ পাবেন। নিচে প্রার্থীদের
              তালিকা দেখে নিতে পারেন।
            </p>
          </div>
          {candidates.length > 0 && (
            <div className="mt-8 space-y-8">
              {GROUPS.map((group) => (
                <section key={group.key}>
                  <h2 className="font-bengali text-lg font-bold">
                    {group.labelEn} প্রার্থীরা
                  </h2>
                  <div className="mt-3 grid gap-4 sm:grid-cols-2">
                    {group.categories.map((cat) => (
                      <div key={cat}>
                        <h3 className="font-bengali mb-2 text-sm font-semibold text-ink-muted">
                          {CATEGORY_LABELS_BN[cat]}
                        </h3>
                        <div className="space-y-2">
                          {candidates
                            .filter((c) => c.category === cat)
                            .map((c) => (
                              <div
                                key={c.id}
                                className="flex items-center gap-3 rounded-xl border border-line bg-surface-2/60 p-3"
                              >
                                <Avatar name={c.name} academicId={c.academicId} />
                                <div className="min-w-0">
                                  <p className="truncate text-sm font-semibold">
                                    {c.name}
                                  </p>
                                  <p className="text-xs text-ink-muted">
                                    ID: {c.academicId}
                                  </p>
                                </div>
                              </div>
                            ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              ))}
            </div>
          )}
        </div>
      ) : view === "success" ? (
        <div className="glass animate-rise rounded-2xl p-8 text-center">
          <p className="text-4xl">✅</p>
          <h1 className="font-bengali mt-3 text-xl font-bold text-emerald-300">
            আপনার ভোট গৃহীত হয়েছে
          </h1>
          <p className="font-bengali mt-2 text-sm text-ink-muted">
            আপনার বর্তমান পছন্দ:
          </p>
          <div className="mx-auto mt-5 grid max-w-md gap-2 text-left sm:grid-cols-2">
            {CATEGORIES.map((cat) => {
              const pick = pickOf(cat);
              return (
                <div
                  key={cat}
                  className="rounded-xl border border-line bg-surface-2/60 p-3"
                >
                  <p className="font-bengali text-[11px] text-ink-muted">
                    {CATEGORY_LABELS_BN[cat]}
                  </p>
                  <p className="mt-0.5 truncate text-sm font-semibold">
                    {pick?.name ?? "—"}
                  </p>
                </div>
              );
            })}
          </div>
          <p className="font-bengali mt-4 text-xs text-ink-muted">
            সময় শেষ হওয়ার আগ পর্যন্ত যতবার খুশি ভোট পরিবর্তন করতে পারবেন।
          </p>
          <button
            type="button"
            onClick={() => {
              setError(null);
              setView("ballot");
            }}
            className="font-bengali mt-5 rounded-xl bg-gradient-to-r from-electric-deep to-emerald-glow/80 px-6 py-2.5 text-sm font-semibold text-white shadow-lg shadow-electric-deep/25 transition hover:-translate-y-0.5"
          >
            ভোট পরিবর্তন করুন
          </button>
        </div>
      ) : (
        <div className="animate-rise space-y-10 pb-28">
          {GROUPS.map((group) => (
            <section key={group.key}>
              <h2 className="font-bengali text-xl font-bold">
                <span className="text-gradient">{group.labelBn}</span>
              </h2>
              <div className="mt-4 grid gap-5 sm:grid-cols-2">
                {group.categories.map((cat) => {
                  const pool = candidates.filter((c) => c.category === cat);
                  return (
                    <div key={cat}>
                      <h3 className="font-bengali mb-2 flex items-center gap-2 text-sm font-semibold text-ink-muted">
                        {CATEGORY_LABELS_BN[cat]}
                        {selections[cat] && (
                          <span className="text-[10px] text-emerald-300">
                            ✓ নির্বাচিত
                          </span>
                        )}
                      </h3>
                      <div className="space-y-2">
                        {pool.length === 0 && (
                          <p className="font-bengali rounded-xl border border-dashed border-line px-3 py-5 text-center text-xs text-ink-muted">
                            এই ক্যাটাগরিতে এখনো কোনো প্রার্থী নেই
                          </p>
                        )}
                        {pool.map((c) => {
                          const pickedIn = pickedPeople.get(c.academicId);
                          const selectedHere = selections[cat] === c.id;
                          return (
                            <CandidateCard
                              key={c.id}
                              name={c.name}
                              academicId={c.academicId}
                              selected={selectedHere}
                              disabled={
                                !selectedHere &&
                                pickedIn !== undefined &&
                                pickedIn !== cat
                              }
                              onSelect={() => toggle(cat, c)}
                            />
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          ))}

          {error && (
            <p className="font-bengali rounded-xl border border-rose-400/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-300">
              {error}
            </p>
          )}

          {/* Sticky submit bar */}
          <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line/60 bg-surface/90 backdrop-blur-md">
            <div className="mx-auto flex max-w-3xl items-center justify-between gap-3 px-4 py-3">
              <p className="font-bengali text-xs text-ink-muted">
                {CATEGORIES.filter((c) => selections[c]).length}/৪টি নির্বাচিত
              </p>
              <button
                type="button"
                disabled={!complete || busy}
                onClick={() => setConfirmOpen(true)}
                className="font-bengali rounded-xl bg-gradient-to-r from-electric-deep to-emerald-glow/80 px-6 py-2.5 text-sm font-semibold text-white shadow-lg shadow-electric-deep/25 transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-40"
              >
                ভোট জমা দিন
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirmation modal */}
      {confirmOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
        >
          <div className="glass animate-rise w-full max-w-md rounded-2xl p-6">
            <h2 className="font-bengali text-lg font-bold">
              আপনার ভোট নিশ্চিত করুন
            </h2>
            <p className="font-bengali mt-1 text-xs text-ink-muted">
              আপনি নিচের প্রার্থীদের ভোট দিচ্ছেন। নিশ্চিত?
            </p>
            <div className="mt-4 space-y-2">
              {CATEGORIES.map((cat) => {
                const pick = pickOf(cat);
                return (
                  <div
                    key={cat}
                    className="flex items-center gap-3 rounded-xl border border-line bg-surface-2/60 p-3"
                  >
                    {pick && (
                      <Avatar
                        name={pick.name}
                        academicId={pick.academicId}
                        size="sm"
                      />
                    )}
                    <div className="min-w-0">
                      <p className="font-bengali text-[11px] text-ink-muted">
                        {CATEGORY_LABELS_BN[cat]}
                      </p>
                      <p className="truncate text-sm font-semibold">
                        {pick?.name}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="mt-5 flex gap-3">
              <button
                type="button"
                onClick={() => setConfirmOpen(false)}
                disabled={busy}
                className="font-bengali flex-1 rounded-xl border border-line px-4 py-2.5 text-sm font-medium text-ink-muted transition hover:text-ink"
              >
                বাতিল
              </button>
              <button
                type="button"
                onClick={submit}
                disabled={busy}
                className="font-bengali flex-1 rounded-xl bg-gradient-to-r from-electric-deep to-emerald-glow/80 px-4 py-2.5 text-sm font-semibold text-white transition hover:-translate-y-0.5 disabled:opacity-60"
              >
                {busy ? "জমা হচ্ছে…" : "নিশ্চিত করুন"}
              </button>
            </div>
          </div>
        </div>
      )}

      <InstructionsModal open={rulesOpen} onClose={closeRules} />
    </>
  );
}
