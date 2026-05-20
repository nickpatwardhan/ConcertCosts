import { DashboardView } from "@/components/dashboard-view";
import { currentCalendarYear } from "@/lib/goals-math";
import { createClient } from "@/lib/supabase/server";
import type { ConcertGoalsRow, ConcertRow } from "@/lib/types";

export default async function DashboardPage() {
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
      <div role="alert" className="alert alert-error">
        <span>Could not load concerts: {concertsResult.error.message}</span>
      </div>
    );
  }

  if (goalsResult.error) {
    return (
      <div role="alert" className="alert alert-error">
        <span>Could not load goals: {goalsResult.error.message}</span>
      </div>
    );
  }

  return (
    <DashboardView
      concerts={(concertsResult.data ?? []) as ConcertRow[]}
      goals={(goalsResult.data ?? null) as ConcertGoalsRow | null}
      goalYear={year}
    />
  );
}
