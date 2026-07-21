"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import {
  CATEGORIES,
  CATEGORY_LABELS_EN as CATEGORY_LABELS,
  type Category,
} from "@/lib/categories";

export type CandidateRow = {
  id: string;
  academicId: string;
  name: string;
  category: Category;
};

export function CandidateManager({ initial }: { initial: CandidateRow[] }) {
  const router = useRouter();
  const [academicId, setAcademicId] = useState("");
  const [category, setCategory] = useState<Category>("CR_MALE");
  const [matched, setMatched] = useState<{ academicId: string; name: string } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [removing, setRemoving] = useState<string | null>(null);

  async function verify() {
    setError(null);
    setMatched(null);
    if (!/^\d{7}$/.test(academicId)) {
      setError("Academic ID must be 7 digits, e.g. 2102027");
      return;
    }
    setBusy(true);
    try {
      const res = await fetch(
        `/api/admin/students/lookup?academicId=${academicId}`
      );
      const data = (await res.json().catch(() => null)) as
        | { student?: { academicId: string; name: string }; error?: string }
        | null;
      if (res.ok && data?.student) setMatched(data.student);
      else setError(data?.error ?? "Lookup failed");
    } catch {
      setError("Something went wrong. Try again.");
    } finally {
      setBusy(false);
    }
  }

  async function confirmAdd() {
    if (!matched) return;
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/candidates", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ academicId: matched.academicId, category }),
      });
      const data = (await res.json().catch(() => null)) as {
        error?: string;
      } | null;
      if (res.ok) {
        setMatched(null);
        setAcademicId("");
        router.refresh();
      } else {
        setError(data?.error ?? "Could not add candidate");
      }
    } catch {
      setError("Something went wrong. Try again.");
    } finally {
      setBusy(false);
    }
  }

  async function remove(row: CandidateRow) {
    if (
      !window.confirm(
        `Remove ${row.name} from ${CATEGORY_LABELS[row.category]}?`
      )
    )
      return;
    setRemoving(row.id);
    setError(null);
    try {
      let res = await fetch(`/api/admin/candidates/${row.id}`, {
        method: "DELETE",
      });

      // Candidate already has votes: warn, then retry with force.
      if (res.status === 409) {
        const data = (await res.json().catch(() => null)) as {
          voteCount?: number;
        } | null;
        const n = data?.voteCount ?? 0;
        if (
          !window.confirm(
            `${row.name} already has ${n} vote${n === 1 ? "" : "s"}.\n\n` +
              `Removing this candidate will DELETE ${n === 1 ? "that entire vote record" : "those entire vote records"} ` +
              `(all 4 choices of each affected voter) — those voters will have to vote again while voting is open.\n\n` +
              `Remove anyway?`
          )
        ) {
          setRemoving(null);
          return;
        }
        res = await fetch(`/api/admin/candidates/${row.id}?force=1`, {
          method: "DELETE",
        });
      }

      if (!res.ok) {
        const data = (await res.json().catch(() => null)) as {
          error?: string;
        } | null;
        setError(data?.error ?? "Could not remove candidate");
      }
      router.refresh();
    } finally {
      setRemoving(null);
    }
  }

  return (
    <>
      {/* Add form */}
      <div className="mt-6 rounded-xl border border-line bg-surface-2/60 p-5">
        <h2 className="text-sm font-semibold">Add candidate</h2>
        <div className="mt-3 flex flex-col gap-3 sm:flex-row">
          <input
            value={academicId}
            onChange={(e) => {
              setAcademicId(e.target.value.trim());
              setMatched(null);
            }}
            inputMode="numeric"
            maxLength={7}
            placeholder="Academic ID, e.g. 2102027"
            className="flex-1 rounded-xl border border-line bg-surface/80 px-3 py-2.5 text-sm outline-none transition focus:border-electric/60 focus:ring-2 focus:ring-electric/20"
          />
          <select
            value={category}
            onChange={(e) => {
              setCategory(e.target.value as Category);
              setMatched(null);
            }}
            className="rounded-xl border border-line bg-surface/80 px-3 py-2.5 text-sm outline-none transition focus:border-electric/60"
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {CATEGORY_LABELS[c]}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={verify}
            disabled={busy}
            className="rounded-xl border border-electric/40 px-4 py-2.5 text-sm font-semibold text-sky-300 transition hover:bg-electric/10 disabled:opacity-60"
          >
            Verify
          </button>
        </div>

        {matched && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-400/30 bg-emerald-500/10 px-4 py-3">
            <div>
              <p className="text-sm font-semibold text-emerald-300">
                {matched.name}
              </p>
              <p className="text-xs text-ink-muted">
                ID {matched.academicId} → {CATEGORY_LABELS[category]}
              </p>
            </div>
            <button
              type="button"
              onClick={confirmAdd}
              disabled={busy}
              className="rounded-xl bg-gradient-to-r from-electric-deep to-emerald-glow/80 px-4 py-2 text-sm font-semibold text-white transition hover:-translate-y-0.5 disabled:opacity-60"
            >
              Confirm &amp; add
            </button>
          </div>
        )}

        {error && (
          <p className="mt-3 rounded-lg border border-rose-400/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-300">
            {error}
          </p>
        )}
      </div>

      {/* Lists by category */}
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        {CATEGORIES.map((cat) => {
          const rows = initial.filter((c) => c.category === cat);
          return (
            <div
              key={cat}
              className="rounded-xl border border-line bg-surface-2/60 p-4"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold">
                  {CATEGORY_LABELS[cat]}
                </h3>
                <span className="rounded-full bg-surface-3 px-2 py-0.5 text-xs text-ink-muted tabular-nums">
                  {rows.length}
                </span>
              </div>
              <ul className="mt-3 space-y-2">
                {rows.length === 0 && (
                  <li className="rounded-lg border border-dashed border-line px-3 py-4 text-center text-xs text-ink-muted">
                    No candidates yet
                  </li>
                )}
                {rows.map((row) => (
                  <li
                    key={row.id}
                    className="flex items-center justify-between gap-2 rounded-lg border border-line bg-surface/60 px-3 py-2"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">{row.name}</p>
                      <p className="text-xs text-ink-muted">{row.academicId}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => remove(row)}
                      disabled={removing === row.id}
                      className="rounded-lg border border-line px-2.5 py-1.5 text-xs text-ink-muted transition hover:border-rose-400/40 hover:text-rose-300 disabled:opacity-50"
                    >
                      {removing === row.id ? "…" : "Remove"}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>
    </>
  );
}
