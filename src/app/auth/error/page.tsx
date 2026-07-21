import Link from "next/link";
import { BrandFooter, BrandHeader } from "@/components/brand";

export const metadata = { title: "Sign-in failed" };

export default function AuthErrorPage() {
  return (
    <div className="circuit-bg flex min-h-dvh flex-col">
      <BrandHeader />

      <main className="mx-auto flex w-full max-w-5xl flex-1 items-center justify-center px-4 py-14 sm:px-6">
        <div className="glass animate-rise w-full max-w-md rounded-2xl p-8 text-center">
          <div className="mx-auto grid h-14 w-14 place-items-center rounded-full border border-rose-400/30 bg-rose-500/10">
            <svg
              width="26"
              height="26"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#fda4af"
              strokeWidth="2"
              strokeLinecap="round"
              aria-hidden
            >
              <circle cx="12" cy="12" r="10" />
              <path d="M15 9l-6 6M9 9l6 6" />
            </svg>
          </div>

          <h1 className="mt-5 text-xl font-bold">This account is not allowed</h1>
          <p className="mt-3 text-sm leading-relaxed text-ink-muted">
            Only <span className="font-semibold text-ink">NOBARUN</span> batch
            students can sign in, using their university email of the form{" "}
            <span className="font-mono text-sky-300">
              ug&lt;ID&gt;@cse.pstu.ac.bd
            </span>
            .
          </p>
          <p className="font-bengali mt-3 text-sm leading-relaxed text-ink-muted">
            শুধুমাত্র নবারুণ ব্যাচের (১৯তম ব্যাচ, সিএসই) শিক্ষার্থীরা তাদের
            ইউনিভার্সিটি ইমেইল দিয়ে লগইন করতে পারবে। ভুল অ্যাকাউন্ট দিয়ে চেষ্টা
            করলে প্রবেশ করা যাবে না।
          </p>

          <Link
            href="/"
            className="mt-6 inline-block rounded-xl bg-gradient-to-r from-electric-deep to-emerald-glow/80 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-electric-deep/25 transition hover:-translate-y-0.5"
          >
            Try again with the correct account
          </Link>
        </div>
      </main>

      <BrandFooter />
    </div>
  );
}
