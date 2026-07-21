"use client";

const AVATAR_GRADIENTS = [
  "from-sky-500 to-blue-700",
  "from-emerald-500 to-teal-700",
  "from-violet-500 to-purple-700",
  "from-amber-500 to-orange-700",
  "from-rose-500 to-pink-700",
  "from-cyan-500 to-sky-700",
];

export function initialsOf(name: string): string {
  const parts = name.replace(/\./g, " ").split(/\s+/).filter(Boolean);
  // Prefer meaningful words over honorific abbreviations like "MD"
  const words = parts.filter((w) => w.length > 2);
  const src = words.length > 0 ? words : parts;
  return src
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join("");
}

export function avatarGradient(academicId: string): string {
  let hash = 0;
  for (const ch of academicId) hash = (hash * 31 + ch.charCodeAt(0)) | 0;
  return AVATAR_GRADIENTS[Math.abs(hash) % AVATAR_GRADIENTS.length]!;
}

export function Avatar({
  name,
  academicId,
  size = "md",
}: {
  name: string;
  academicId: string;
  size?: "sm" | "md";
}) {
  const cls = size === "sm" ? "h-9 w-9 text-xs" : "h-11 w-11 text-sm";
  return (
    <div
      className={`grid shrink-0 place-items-center rounded-full bg-gradient-to-br font-bold text-white ${cls} ${avatarGradient(academicId)}`}
      aria-hidden
    >
      {initialsOf(name)}
    </div>
  );
}

export function CandidateCard({
  name,
  academicId,
  selected,
  disabled,
  onSelect,
}: {
  name: string;
  academicId: string;
  selected: boolean;
  /** Person already picked in another category. */
  disabled: boolean;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      disabled={disabled}
      aria-pressed={selected}
      className={`group relative flex w-full items-center gap-3 rounded-xl border p-3 text-left transition duration-200 ${
        selected
          ? "border-emerald-400/60 bg-emerald-500/10 shadow-lg shadow-emerald-500/10"
          : disabled
            ? "cursor-not-allowed border-line bg-surface-2/40 opacity-45"
            : "border-line bg-surface-2/60 hover:-translate-y-0.5 hover:border-electric/50 hover:bg-surface-3/60"
      }`}
    >
      <Avatar name={name} academicId={academicId} />
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold">{name}</p>
        <p className="text-xs text-ink-muted">ID: {academicId}</p>
        {disabled && !selected && (
          <p className="font-bengali mt-0.5 text-[10px] text-amber-300/90">
            অন্য ক্যাটাগরিতে নির্বাচিত
          </p>
        )}
      </div>
      <span
        className={`grid h-6 w-6 shrink-0 place-items-center rounded-full border transition-all duration-200 ${
          selected
            ? "scale-110 border-emerald-400 bg-emerald-400 text-surface"
            : "border-line text-transparent group-hover:border-electric/50"
        }`}
        aria-hidden
      >
        <svg
          width="13"
          height="13"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M20 6L9 17l-5-5" />
        </svg>
      </span>
    </button>
  );
}
