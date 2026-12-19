export default function PostSkeleton() {
  return (
    <div className="rounded-3xl border border-stone-200/70 bg-white p-4 shadow-soft">
      <div className="mb-4 flex items-center gap-3">
        <div className="skeleton h-11 w-11 rounded-full" />
        <div className="flex-1 space-y-2">
          <div className="skeleton h-3.5 w-36 rounded-full" />
          <div className="skeleton h-3 w-24 rounded-full" />
        </div>
      </div>

      <div className="mb-4 space-y-2.5">
        <div className="skeleton h-3.5 w-full rounded-full" />
        <div className="skeleton h-3.5 w-11/12 rounded-full" />
        <div className="skeleton h-3.5 w-2/3 rounded-full" />
      </div>

      <div className="skeleton mb-4 h-64 w-full rounded-2xl" />

      <div className="mb-4 flex justify-between">
        <div className="skeleton h-3.5 w-20 rounded-full" />
        <div className="skeleton h-3.5 w-32 rounded-full" />
      </div>

      <div className="grid grid-cols-3 gap-3 border-t border-stone-100 pt-3">
        <div className="skeleton h-9 rounded-xl" />
        <div className="skeleton h-9 rounded-xl" />
        <div className="skeleton h-9 rounded-xl" />
      </div>
    </div>
  );
}
