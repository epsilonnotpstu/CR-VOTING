import { BrandFooter, BrandHeader } from "@/components/brand";

export default function VoteLoading() {
  return (
    <div className="circuit-bg flex min-h-dvh flex-col">
      <BrandHeader />
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-8 sm:px-6">
        <div className="glass mb-6 h-16 animate-pulse rounded-2xl" />
        <div className="mx-auto mb-8 flex justify-center gap-3">
          {Array.from({ length: 4 }, (_, i) => (
            <div
              key={i}
              className="glass h-20 w-16 animate-pulse rounded-xl sm:w-20"
            />
          ))}
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          {Array.from({ length: 4 }, (_, i) => (
            <div key={i} className="space-y-2">
              <div className="h-4 w-24 animate-pulse rounded bg-surface-3" />
              <div className="h-16 animate-pulse rounded-xl bg-surface-2/80" />
              <div className="h-16 animate-pulse rounded-xl bg-surface-2/80" />
            </div>
          ))}
        </div>
      </main>
      <BrandFooter />
    </div>
  );
}
