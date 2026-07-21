import Link from "next/link";

export function BrandMark({ size = 40 }: { size?: number }) {
  return (
    <div
      className="grid place-items-center rounded-xl bg-gradient-to-br from-electric-deep to-emerald-glow/80 shadow-lg shadow-electric-deep/30"
      style={{ width: size, height: size }}
    >
      <svg
        width={size * 0.55}
        height={size * 0.55}
        viewBox="0 0 24 24"
        fill="none"
        stroke="white"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden
      >
        <path d="M9 12l2 2 4-5" />
        <path d="M5 7v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7" />
        <path d="M3 7h18" />
        <path d="M12 3v4" />
      </svg>
    </div>
  );
}

export function BrandHeader() {
  return (
    <header className="border-b border-line/60">
      <div className="mx-auto flex max-w-5xl items-center gap-3 px-4 py-4 sm:px-6">
        <Link href="/" className="flex items-center gap-3">
          <BrandMark />
          <div>
            <p className="text-sm font-bold leading-tight tracking-wide">
              NOBARUN <span className="text-ink-muted font-medium">—</span>{" "}
              <span className="text-gradient">CR Election 2026</span>
            </p>
            <p className="text-[11px] leading-tight text-ink-muted">
              19th Batch • Session 2021-22 • Dept. of CSE, PSTU
            </p>
          </div>
        </Link>
      </div>
    </header>
  );
}

export function BrandFooter() {
  return (
    <footer className="mt-auto border-t border-line/60">
      <div className="mx-auto max-w-5xl px-4 py-6 text-center sm:px-6">
        <p className="text-xs text-ink-muted">
          NOBARUN — CR Election 2026 · 19th Batch • Session 2021-22 • Dept. of
          CSE, Patuakhali Science and Technology University
        </p>
      </div>
    </footer>
  );
}
