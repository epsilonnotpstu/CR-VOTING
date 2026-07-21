import { auth, signIn, signOut } from "@/auth";
import { BrandFooter, BrandHeader } from "@/components/brand";
import {
  computeStatus,
  formatDhaka,
  getElectionSettings,
} from "@/lib/election";

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden>
      <path
        fill="#EA4335"
        d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
      />
      <path
        fill="#4285F4"
        d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
      />
      <path
        fill="#FBBC05"
        d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
      />
      <path
        fill="#34A853"
        d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
      />
    </svg>
  );
}

const STATUS_BADGE: Record<string, { label: string; cls: string; dot: string }> =
  {
    NOT_CONFIGURED: {
      label: "Schedule coming soon",
      cls: "text-ink-muted border-line",
      dot: "bg-ink-muted",
    },
    NOT_STARTED: {
      label: "Voting not started",
      cls: "text-sky-300 border-sky-400/30",
      dot: "bg-sky-400",
    },
    LIVE: {
      label: "Voting is LIVE",
      cls: "text-emerald-300 border-emerald-400/30",
      dot: "bg-emerald-400 live-dot",
    },
    ENDED: {
      label: "Voting has ended",
      cls: "text-rose-300 border-rose-400/30",
      dot: "bg-rose-400",
    },
  };

export default async function Home() {
  const [session, settings] = await Promise.all([auth(), getElectionSettings()]);
  const status = computeStatus(settings);
  const badge = STATUS_BADGE[status]!;

  return (
    <div className="circuit-bg flex min-h-dvh flex-col">
      <BrandHeader />

      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col items-center justify-center px-4 py-14 sm:px-6">
        <div className="animate-rise text-center">
          <span
            className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-medium ${badge.cls}`}
          >
            <span className={`h-1.5 w-1.5 rounded-full ${badge.dot}`} />
            {badge.label}
          </span>

          <h1 className="mt-6 text-4xl font-extrabold tracking-tight sm:text-6xl">
            <span className="text-gradient">NOBARUN</span>
            <br />
            CR Election 2026
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-ink-muted sm:text-base">
            19th Batch • Session 2021-22 • Dept. of CSE, PSTU
            <br />
            Elect your CR and Co-CR — male &amp; female subcategories, four
            secure votes per student.
          </p>
        </div>

        <div className="glass animate-rise-delayed mt-10 w-full max-w-md rounded-2xl p-6 sm:p-8">
          {session?.user ? (
            <div className="text-center">
              <p className="text-sm text-ink-muted">Signed in as</p>
              <p className="mt-1 font-semibold">{session.user.name}</p>
              <p className="text-xs text-ink-muted">
                ID: {session.user.academicId}
              </p>

              <div className="mt-6 rounded-xl border border-line bg-surface-2/60 p-4 text-sm text-ink-muted">
                {status === "LIVE" ? (
                  <span className="font-bengali">
                    ভোট চলছে! এখনই আপনার ভোট দিন।
                  </span>
                ) : status === "NOT_STARTED" && settings ? (
                  <>
                    Voting opens{" "}
                    <span className="font-medium text-ink">
                      {formatDhaka(settings.startTime)}
                    </span>{" "}
                    (Dhaka time).
                  </>
                ) : status === "ENDED" ? (
                  <span className="font-bengali">
                    ভোট শেষ — ফলাফল দেখুন।
                  </span>
                ) : (
                  <>The voting schedule will be announced soon. Stay tuned!</>
                )}
              </div>

              <a
                href={status === "ENDED" ? "/results" : "/vote"}
                className="font-bengali mt-4 block w-full rounded-xl bg-gradient-to-r from-electric-deep to-emerald-glow/80 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-electric-deep/25 transition hover:-translate-y-0.5"
              >
                {status === "ENDED" ? "ফলাফল দেখুন" : "ভোট দিতে যান →"}
              </a>

              <form
                action={async () => {
                  "use server";
                  await signOut({ redirectTo: "/" });
                }}
                className="mt-6"
              >
                <button
                  type="submit"
                  className="w-full rounded-xl border border-line px-4 py-2.5 text-sm font-medium text-ink-muted transition hover:border-rose-400/40 hover:text-rose-300"
                >
                  Sign out
                </button>
              </form>
            </div>
          ) : (
            <div className="text-center">
              <h2 className="text-lg font-semibold">Voter sign in</h2>
              <p className="mt-1 text-sm text-ink-muted">
                Use your university Google account
              </p>

              <form
                action={async () => {
                  "use server";
                  await signIn("google", { redirectTo: "/vote" });
                }}
                className="mt-6"
              >
                <button
                  type="submit"
                  className="flex w-full items-center justify-center gap-3 rounded-xl bg-white px-4 py-3 text-sm font-semibold text-slate-800 shadow-lg shadow-black/30 transition hover:-translate-y-0.5 hover:shadow-xl"
                >
                  <GoogleIcon />
                  Sign in with Google
                </button>
              </form>

              <p className="mt-5 text-xs leading-relaxed text-ink-muted">
                Only NOBARUN batch emails are allowed —{" "}
                <span className="font-mono text-sky-300">
                  ug&lt;ID&gt;@cse.pstu.ac.bd
                </span>
                <br />
                <span className="font-bengali">
                  শুধুমাত্র নবারুণ ব্যাচের ইউনিভার্সিটি ইমেইল দিয়ে প্রবেশ করা
                  যাবে।
                </span>
              </p>
            </div>
          )}
        </div>
      </main>

      <BrandFooter />
    </div>
  );
}
