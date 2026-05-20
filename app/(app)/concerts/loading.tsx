export default function ConcertsLoading() {
  return (
    <div className="page-shell">
      <div className="space-y-3">
        <div className="skeleton h-10 w-40" />
        <div className="skeleton h-4 w-64 max-w-full" />
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {[1, 2, 3].map((n) => (
          <div key={n} className="app-card">
            <div className="card-body gap-3">
              <div className="skeleton h-6 w-3/4" />
              <div className="skeleton h-4 w-1/2" />
              <div className="grid grid-cols-2 gap-2">
                <div className="skeleton h-16 w-full rounded-xl" />
                <div className="skeleton h-16 w-full rounded-xl" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
