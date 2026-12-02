export default function Loading() {
  return (
    <div className="p-6 md:p-10 max-w-5xl mx-auto w-full space-y-4" aria-busy="true">
      <div className="skeleton h-9 w-44" />
      <div className="skeleton h-4 w-64" />
      <div className="grid gap-4 md:grid-cols-2 mt-6">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="skeleton h-28" />
        ))}
      </div>
    </div>
  );
}
