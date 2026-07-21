import type { ElectionStatus } from "@/lib/election";

const STYLES: Record<ElectionStatus, { label: string; cls: string; dot: string }> =
  {
    NOT_CONFIGURED: {
      label: "Not configured",
      cls: "text-ink-muted border-line",
      dot: "bg-ink-muted",
    },
    NOT_STARTED: {
      label: "Not started",
      cls: "text-sky-300 border-sky-400/30 bg-sky-500/10",
      dot: "bg-sky-400",
    },
    LIVE: {
      label: "Live",
      cls: "text-emerald-300 border-emerald-400/30 bg-emerald-500/10",
      dot: "bg-emerald-400 live-dot",
    },
    ENDED: {
      label: "Ended",
      cls: "text-rose-300 border-rose-400/30 bg-rose-500/10",
      dot: "bg-rose-400",
    },
  };

export function StatusBadge({ status }: { status: ElectionStatus }) {
  const s = STYLES[status];
  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold ${s.cls}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${s.dot}`} />
      {s.label}
    </span>
  );
}
