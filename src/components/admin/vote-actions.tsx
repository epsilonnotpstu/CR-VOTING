"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function DeleteVoteButton({
  voteId,
  voterName,
}: {
  voteId: string;
  voterName: string;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function onDelete() {
    if (
      !window.confirm(
        `Delete the vote cast by ${voterName}? They will be able to vote again while voting is open.`
      )
    )
      return;
    setBusy(true);
    try {
      const res = await fetch(`/api/admin/votes/${voteId}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const data = (await res.json().catch(() => null)) as {
          error?: string;
        } | null;
        window.alert(data?.error ?? "Could not delete this vote.");
      }
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  return (
    <button
      type="button"
      onClick={onDelete}
      disabled={busy}
      className="rounded-lg border border-line px-2.5 py-1.5 text-xs text-ink-muted transition hover:border-rose-400/40 hover:text-rose-300 disabled:opacity-50"
    >
      {busy ? "…" : "Delete"}
    </button>
  );
}

export function DeleteAllVotesButton({ count }: { count: number }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function onDeleteAll() {
    const typed = window.prompt(
      `This will permanently delete ALL ${count} vote${count === 1 ? "" : "s"}. ` +
        `Use this to clear test votes before the real election.\n\n` +
        `Type DELETE to confirm:`
    );
    if (typed !== "DELETE") return;
    setBusy(true);
    try {
      const res = await fetch("/api/admin/votes", { method: "DELETE" });
      if (!res.ok) {
        const data = (await res.json().catch(() => null)) as {
          error?: string;
        } | null;
        window.alert(data?.error ?? "Could not delete votes.");
      }
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  return (
    <button
      type="button"
      onClick={onDeleteAll}
      disabled={busy || count === 0}
      className="rounded-xl border border-rose-400/40 px-4 py-2 text-sm font-semibold text-rose-300 transition hover:bg-rose-500/10 disabled:cursor-not-allowed disabled:opacity-50"
    >
      {busy ? "Deleting…" : "Delete all votes"}
    </button>
  );
}
