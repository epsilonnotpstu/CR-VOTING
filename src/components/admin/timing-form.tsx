"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function TimingForm({
  initialStart,
  initialEnd,
}: {
  initialStart: string;
  initialEnd: string;
}) {
  const router = useRouter();
  const [start, setStart] = useState(initialStart);
  const [end, setEnd] = useState(initialEnd);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSaved(false);

    if (!start || !end) {
      setError("Both start and end time are required.");
      return;
    }
    if (end <= start) {
      setError("End time must be after start time.");
      return;
    }

    setBusy(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ startTime: start, endTime: end }),
      });
      if (res.ok) {
        setSaved(true);
        router.refresh();
      } else {
        const data = (await res.json().catch(() => null)) as {
          error?: string;
        } | null;
        setError(data?.error ?? "Could not save settings");
      }
    } catch {
      setError("Something went wrong. Try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form
      onSubmit={onSubmit}
      className="mt-6 rounded-xl border border-line bg-surface-2/60 p-5"
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="startTime"
            className="mb-1 block text-xs font-medium text-ink-muted"
          >
            Voting starts (Dhaka time)
          </label>
          <input
            id="startTime"
            type="datetime-local"
            value={start}
            onChange={(e) => {
              setStart(e.target.value);
              setSaved(false);
            }}
            required
            className="w-full rounded-xl border border-line bg-surface/80 px-3 py-2.5 text-sm outline-none transition focus:border-electric/60 focus:ring-2 focus:ring-electric/20 [color-scheme:dark]"
          />
        </div>
        <div>
          <label
            htmlFor="endTime"
            className="mb-1 block text-xs font-medium text-ink-muted"
          >
            Voting ends (Dhaka time)
          </label>
          <input
            id="endTime"
            type="datetime-local"
            value={end}
            onChange={(e) => {
              setEnd(e.target.value);
              setSaved(false);
            }}
            required
            className="w-full rounded-xl border border-line bg-surface/80 px-3 py-2.5 text-sm outline-none transition focus:border-electric/60 focus:ring-2 focus:ring-electric/20 [color-scheme:dark]"
          />
        </div>
      </div>

      {error && (
        <p className="mt-4 rounded-lg border border-rose-400/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-300">
          {error}
        </p>
      )}
      {saved && (
        <p className="mt-4 rounded-lg border border-emerald-400/30 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-300">
          Voting window saved.
        </p>
      )}

      <button
        type="submit"
        disabled={busy}
        className="mt-5 rounded-xl bg-gradient-to-r from-electric-deep to-emerald-glow/80 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-electric-deep/25 transition hover:-translate-y-0.5 disabled:opacity-60"
      >
        {busy ? "Saving…" : "Save voting window"}
      </button>
    </form>
  );
}
