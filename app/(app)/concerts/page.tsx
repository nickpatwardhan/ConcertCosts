import { ConcertCard } from "@/components/concert-card";
import { PageHeader } from "@/components/ui/page-header";
import { EmptyState } from "@/components/ui/empty-state";
import { AlertBanner } from "@/components/ui/alert-banner";
import { createClient } from "@/lib/supabase/server";
import { GitCompareArrows } from "lucide-react";
import Link from "next/link";

export default async function ConcertsPage() {
  const supabase = await createClient();
  const { data: concerts, error } = await supabase
    .from("concerts")
    .select("*")
    .order("concert_date", { ascending: false });

  if (error) {
    return (
      <AlertBanner variant="error">
        Could not load concerts: {error.message}
      </AlertBanner>
    );
  }

  const list = concerts ?? [];

  return (
    <div className="page-shell">
      <PageHeader
        title="My concerts"
        subtitle="Everything here is just for your account."
        action={
          list.length >= 2 ? (
            <Link
              href="/concerts/compare"
              className="btn btn-outline btn-sm gap-1"
            >
              <GitCompareArrows className="h-4 w-4" aria-hidden />
              Compare
            </Link>
          ) : undefined
        }
      />

      {list.length === 0 ? (
        <EmptyState />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {list.map((c, i) => (
            <ConcertCard key={c.id} concert={c} index={i} />
          ))}
        </div>
      )}
    </div>
  );
}
