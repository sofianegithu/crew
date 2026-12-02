export default function Loading() {
  return (
    <div className="flex flex-col h-dvh min-h-0" aria-busy="true">
      <div className="border-b border-[var(--border)] px-5 py-3 flex items-center justify-between">
        <div className="skeleton h-7 w-56" />
        <div className="skeleton h-7 w-40 hidden sm:block" />
      </div>
      <div className="border-b border-[var(--border)] px-5 py-2.5 flex gap-3">
        {[0, 1, 2, 3, 4].map((i) => (
          <div key={i} className="skeleton h-8 w-8 rounded-full shrink-0" />
        ))}
      </div>
      <div className="flex-1 p-4 space-y-5">
        {[0, 1, 2].map((i) => (
          <div key={i} className="flex gap-3">
            <div className="skeleton h-8 w-8 rounded-full shrink-0" />
            <div className="flex-1 space-y-2">
              <div className="skeleton h-3 w-32" />
              <div className="skeleton h-3 w-full max-w-md" />
              <div className="skeleton h-3 w-2/3 max-w-sm" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
