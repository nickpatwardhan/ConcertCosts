import { GoalsForm } from "@/components/goals-form";
import { GoalsProgress } from "@/components/goals-progress";
import { PageHeader } from "@/components/ui/page-header";
import { AlertBanner } from "@/components/ui/alert-banner";
import { currentCalendarYear } from "@/lib/goals-math";
import { createClient } from "@/lib/supabase/server";
import type { ConcertGoalsRow, ConcertRow } from "@/lib/types";
import Link from "next/link";

export default async function GoalsPage() {
  const year = currentCalendarYear();
  const supabase = await createClient();

  const [concertsResult, goalsResult] = await Promise.all([
    supabase
      .from("concerts")
      .select("*")
      .order("concert_date", { ascending: false }),
    supabase
      .from("concert_goals")
      .select("*")
      .eq("goal_year", year)
      .maybeSingle(),
  ]);

  if (concertsResult.error) {
    return (
      <AlertBanner variant="error">
        Could not load concerts: {concertsResult.error.message}
      </AlertBanner>
    );
  }

  if (goalsResult.error) {
    return (
      <AlertBanner variant="error">
        Could not load goals: {goalsResult.error.message}
      </AlertBanner>
    );
  }

  const concerts = (concertsResult.data ?? []) as ConcertRow[];
  const goals = (goalsResult.data ?? null) as ConcertGoalsRow | null;

  return (
    <div className="page-shell space-y-8">
      <PageHeader
        title="Goals & budgets"
        subtitle="Plan how much you want to spend and how many shows to catch this year."
        action={
          <Link href="/dashboard" className="btn btn-ghost btn-sm">
            Dashboard
          </Link>
        }
      />

      <GoalsProgress concerts={concerts} goals={goals} year={year} />

      <GoalsForm initialGoals={goals} initialYear={year} />
    </div>
  );
}
