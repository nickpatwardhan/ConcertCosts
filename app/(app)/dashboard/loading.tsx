export default function DashboardLoading() {
  return (
    <div className="page-shell">
      <div className="space-y-3">
        <div className="skeleton h-10 w-48" />
        <div className="skeleton h-4 w-72 max-w-full" />
      </div>
      <div className="app-card">
        <div className="card-body p-0">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-0">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="p-4 border-b border-base-300/50">
                <div className="skeleton h-3 w-20 mb-2" />
                <div className="skeleton h-8 w-24" />
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        {[1, 2, 3, 4].map((n) => (
          <div key={n} className="app-card">
            <div className="card-body gap-2">
              <div className="skeleton h-3 w-28" />
              <div className="skeleton h-6 w-full" />
            </div>
          </div>
        ))}
      </div>
      <div className="app-card">
        <div className="card-body gap-4">
          <div className="skeleton h-6 w-56" />
          <div className="skeleton h-56 md:h-80 w-full" />
        </div>
      </div>
    </div>
  );
}
