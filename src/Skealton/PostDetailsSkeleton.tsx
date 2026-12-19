export default function PostDetailsSkeleton() {
  return (
    <div className="mx-auto max-w-5xl animate-fade-in">
      <div className="skeleton mb-3 h-9 w-24 rounded-xl" />

      <div className="overflow-hidden rounded-3xl border border-stone-200/70 bg-white shadow-card lg:flex">
        <div className="skeleton min-h-64 bg-stone-200 lg:w-1/2" />

        <div className="flex-1 p-4">
          <div className="mb-5 flex items-center gap-3">
            <div className="skeleton h-11 w-11 rounded-full" />
            <div className="flex-1 space-y-2">
              <div className="skeleton h-3.5 w-36 rounded-full" />
              <div className="skeleton h-3 w-24 rounded-full" />
            </div>
          </div>

          <div className="space-y-2.5">
            <div className="skeleton h-3.5 w-full rounded-full" />
            <div className="skeleton h-3.5 w-5/6 rounded-full" />
            <div className="skeleton h-3.5 w-2/3 rounded-full" />
          </div>

          <div className="my-5 flex justify-between border-y border-stone-100 py-4">
            <div className="skeleton h-3.5 w-20 rounded-full" />
            <div className="skeleton h-3.5 w-32 rounded-full" />
          </div>

          <div className="skeleton mb-4 h-3.5 w-28 rounded-full" />

          {[1, 2, 3].map((row) => (
            <div key={row} className="mb-4 flex gap-3">
              <div className="skeleton h-9 w-9 rounded-full" />
              <div className="flex-1 space-y-2 rounded-2xl bg-stone-50 p-3">
                <div className="skeleton h-3 w-28 rounded-full" />
                <div className="skeleton h-3 w-full rounded-full" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
