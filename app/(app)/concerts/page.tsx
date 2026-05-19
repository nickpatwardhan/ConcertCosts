import { ConcertCard } from "@/components/concert-card";
import { createClient } from "@/lib/supabase/server";
import Link from "next/link";

export default async function ConcertsPage() {
  const supabase = await createClient();
  const { data: concerts, error } = await supabase
    .from("concerts")
    .select("*")
    .order("concert_date", { ascending: false });

  if (error) {
    return (
      <div role="alert" className="alert alert-error">
        <span>Could not load concerts: {error.message}</span>
      </div>
    );
  }

  const list = concerts ?? [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">My concerts</h1>
        <p className="opacity-70 mt-1">
          Everything here is just for your account.
        </p>
      </div>

      {list.length === 0 ? (
        <div className="card bg-base-100 border border-base-300 shadow-inner">
          <div className="card-body items-center text-center gap-3 py-16">
            <h2 className="card-title">No concerts logged yet</h2>
            <p className="max-w-md opacity-80">
              No concerts logged yet. Add your first concert to start seeing your
              dashboard.
            </p>
            <Link href="/concerts/new" className="btn btn-primary">
              Add your first concert
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid gap-4">
          {list.map((c) => (
            <ConcertCard key={c.id} concert={c} />
          ))}
        </div>
      )}
    </div>
  );
}
