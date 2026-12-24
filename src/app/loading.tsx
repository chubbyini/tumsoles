const SKELETON_CARD_KEYS = [
  "card-1",
  "card-2",
  "card-3",
  "card-4",
  "card-5",
  "card-6",
];

/**
 * Storefront loading skeleton in warm `#F3ECE2` tones matching the
 * mobile 2-column catalogue grid.
 */
export default function StorefrontLoading() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading Tumssoles catalogue"
      className="mx-auto flex w-full max-w-5xl flex-col gap-8 px-4 py-6 sm:gap-12 sm:px-6 sm:py-10"
    >
      <span className="sr-only">Loading Tumssoles catalogue…</span>

      {/* Hero skeleton */}
      <div className="animate-pulse rounded-3xl border border-[#E5DDD2] bg-[#F3ECE2] px-5 py-8 sm:px-10 sm:py-12">
        <div className="max-w-2xl space-y-4">
          <div className="h-6 w-56 rounded-full bg-[#E5DDD2]/80" />
          <div className="h-10 w-4/5 rounded-xl bg-[#E5DDD2]/80 sm:h-12" />
          <div className="h-4 w-full max-w-lg rounded-lg bg-[#E5DDD2]/70" />
          <div className="h-10 w-40 rounded-full bg-[#E5DDD2]/80" />
        </div>
      </div>

      {/* Section jump cards skeleton */}
      <div className="grid grid-cols-2 gap-3 sm:gap-5">
        <div className="h-32 animate-pulse rounded-2xl border border-[#E5DDD2] bg-[#F3ECE2] sm:h-40" />
        <div className="h-32 animate-pulse rounded-2xl border border-[#E5DDD2] bg-[#F3ECE2] sm:h-40" />
      </div>

      {/* Mobile 2-column catalogue grid skeleton */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="h-8 w-44 animate-pulse rounded-lg bg-[#F3ECE2]" />
          <div className="h-4 w-20 animate-pulse rounded-lg bg-[#F3ECE2]" />
        </div>

        <div
          data-testid="storefront-loading-grid"
          className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4"
        >
          {SKELETON_CARD_KEYS.map((key) => (
            <div
              key={key}
              className="animate-pulse rounded-2xl border border-[#E5DDD2] bg-[#FAF7F2] p-2 sm:p-2.5"
            >
              <div className="aspect-[4/5] w-full rounded-xl bg-[#F3ECE2]" />
              <div className="space-y-2 px-1 pb-1 pt-3">
                <div className="h-3 w-14 rounded bg-[#F3ECE2]" />
                <div className="h-5 w-3/4 rounded bg-[#F3ECE2]" />
                <div className="flex gap-1.5 pt-0.5">
                  <div className="h-3.5 w-3.5 rounded-full bg-[#F3ECE2]" />
                  <div className="h-3.5 w-3.5 rounded-full bg-[#F3ECE2]" />
                  <div className="h-3.5 w-3.5 rounded-full bg-[#F3ECE2]" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
