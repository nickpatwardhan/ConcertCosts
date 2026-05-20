import { CompareConcertsPicker } from "@/components/compare-concerts-picker";
import { CompareConcertsView } from "@/components/compare-concerts-view";
import { AlertBanner } from "@/components/ui/alert-banner";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { createClient } from "@/lib/supabase/server";
import { GitCompareArrows } from "lucide-react";
import Link from "next/link";

type ComparePageProps = {
  searchParams: Promise<{ a?: string; b?: string }>;
};

export default async function CompareConcertsPage({
  searchParams,
}: ComparePageProps) {
  const { a, b } = await searchParams;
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

  if (list.length < 2) {
    return (
      <div className="page-shell">
        <PageHeader
          title="Compare concerts"
          subtitle="See two shows side by side — costs, fun, and value."
          action={
            <Link href="/concerts" className="btn btn-ghost btn-sm">
              Back to list
            </Link>
          }
        />
        <EmptyState
          title="Need at least two concerts"
          description="Add another show to your list, then come back to compare them."
          actionLabel="Add a concert"
          actionHref="/concerts/new"
          icon={<GitCompareArrows className="h-10 w-10" strokeWidth={1.5} />}
        />
      </div>
    );
  }

  const concertA = a ? list.find((c) => c.id === a) : undefined;
  const concertB = b ? list.find((c) => c.id === b) : undefined;
  const hasValidPair =
    concertA && concertB && concertA.id !== concertB.id;

  return (
    <div className="page-shell">
      <PageHeader
        title="Compare concerts"
        subtitle="See two shows side by side — costs, fun, and value."
        action={
          <Link href="/concerts" className="btn btn-ghost btn-sm">
            Back to list
          </Link>
        }
      />

      <CompareConcertsPicker
        concerts={list}
        initialA={a ?? ""}
        initialB={b ?? ""}
      />

      {a && b && a === b && (
        <AlertBanner variant="info">
          Pick two different concerts — you selected the same show twice.
        </AlertBanner>
      )}

      {a && b && a !== b && (!concertA || !concertB) && (
        <AlertBanner variant="error">
          One or both concerts could not be found. They may have been deleted.
        </AlertBanner>
      )}

      {hasValidPair && (
        <CompareConcertsView concertA={concertA} concertB={concertB} />
      )}
    </div>
  );
}
