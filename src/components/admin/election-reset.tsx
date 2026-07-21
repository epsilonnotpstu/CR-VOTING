"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function ResetElectionButton({ votesCast }: { votesCast: number }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<number | null>(null);

  async function onReset() {
    const typed = window.prompt(
      `This will PERMANENTLY delete:\n` +
        `  • all ${votesCast} vote${votesCast === 1 ? "" : "s"}\n` +
        `  • the voting window (start/end time)\n\n` +
        `Candidates and registered accounts are kept. Voters will be able ` +
        `to vote again once you set a new voting window.\n\n` +
        `Type RESET to confirm:`
    );
    if (typed !== "RESET") return;
    setBusy(true);
    setDone(null);
    try {
      const res = await fetch("/api/admin/election-reset", { method: "POST" });
      const data = (await res.json().catch(() => null)) as {
        deletedVotes?: number;
        error?: string;
      } | null;
      if (res.ok) {
        setDone(data?.deletedVotes ?? 0);
      } else {
        window.alert(data?.error ?? "Reset failed. Try again.");
      }
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      <button
        type="button"
        onClick={onReset}
        disabled={busy}
        className="rounded-xl border border-rose-400/40 px-4 py-2 text-sm font-semibold text-rose-300 transition hover:bg-rose-500/10 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {busy ? "Resetting…" : "Reset election"}
      </button>
      {done !== null && (
        <p className="text-xs text-emerald-300">
          Reset complete — {done} vote{done === 1 ? "" : "s"} deleted, voting
          window cleared.
        </p>
      )}
    </div>
  );
}
