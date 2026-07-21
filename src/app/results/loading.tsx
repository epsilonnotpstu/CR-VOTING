import { BrandFooter, BrandHeader } from "@/components/brand";

export default function ResultsLoading() {
  return (
    <div className="circuit-bg flex min-h-dvh flex-col">
      <BrandHeader />
      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-10 sm:px-6">
        <div className="mx-auto h-10 w-64 animate-pulse rounded-xl bg-surface-3" />
        <div className="mt-10 grid gap-6 md:grid-cols-2">
          {Array.from({ length: 4 }, (_, i) => (
            <div key={i} className="space-y-3">
              <div className="h-4 w-28 animate-pulse rounded bg-surface-3" />
              <div className="h-24 animate-pulse rounded-xl bg-surface-2/80" />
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
