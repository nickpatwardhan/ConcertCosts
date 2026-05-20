"use client";

import { createClient } from "@/lib/supabase/client";
import { currentCalendarYear, goalYearOptions } from "@/lib/goals-math";
import type { ConcertGoalsRow } from "@/lib/types";
import { AlertBanner } from "@/components/ui/alert-banner";
import { LoadingButton } from "@/components/ui/loading-button";
import { MoneyInput } from "@/components/ui/money-input";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";

type GoalsFormProps = {
  initialGoals: ConcertGoalsRow | null;
  initialYear?: number;
};

function budgetToInput(value: string | number | null | undefined): string {
  if (value === null || value === undefined) return "";
  const n = typeof value === "number" ? value : parseFloat(String(value));
  return Number.isFinite(n) && n > 0 ? String(n) : "";
}

export function GoalsForm({ initialGoals, initialYear }: GoalsFormProps) {
  const router = useRouter();
  const supabase = createClient();
  const defaultYear = initialGoals?.goal_year ?? initialYear ?? currentCalendarYear();

  const [year, setYear] = useState(defaultYear);
  const [spendingBudget, setSpendingBudget] = useState(() =>
    budgetToInput(initialGoals?.spending_budget),
  );
  const [maxConcerts, setMaxConcerts] = useState(() =>
    initialGoals?.max_concerts != null ? String(initialGoals.max_concerts) : "",
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function loadGoalsForYear() {
      const { data, error: fetchError } = await supabase
        .from("concert_goals")
        .select("*")
        .eq("goal_year", year)
        .maybeSingle();

      if (cancelled) return;

      if (fetchError) {
        setError(fetchError.message);
        return;
      }

      if (data) {
        setSpendingBudget(budgetToInput(data.spending_budget));
        setMaxConcerts(
          data.max_concerts != null ? String(data.max_concerts) : "",
        );
      } else {
        setSpendingBudget("");
        setMaxConcerts("");
      }
    }

    void loadGoalsForYear();
    return () => {
      cancelled = true;
    };
  }, [year, supabase]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const hasBudget = spendingBudget.trim() !== "";
    const hasMax = maxConcerts.trim() !== "";

    if (!hasBudget && !hasMax) {
      setError("Set at least one goal — a spending budget or a max number of concerts.");
      return;
    }

    const budget = hasBudget ? parseFloat(spendingBudget) : null;
    const max = hasMax ? parseInt(maxConcerts, 10) : null;

    if (hasBudget && (!Number.isFinite(budget) || budget! < 0)) {
      setError("Enter a valid spending budget.");
      return;
    }
    if (hasMax && (!Number.isFinite(max) || max! < 1)) {
      setError("Max concerts must be at least 1.");
      return;
    }

    setLoading(true);
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) {
        setError("You must be signed in to save goals.");
        return;
      }

      const row = {
        user_id: user.id,
        goal_year: year,
        spending_budget: hasBudget ? budget : null,
        max_concerts: hasMax ? max : null,
        updated_at: new Date().toISOString(),
      };

      const { error: upsertError } = await supabase.from("concert_goals").upsert(
        row,
        { onConflict: "user_id,goal_year" },
      );

      if (upsertError) {
        setError(upsertError.message);
        toast.error("Could not save goals", { description: upsertError.message });
        return;
      }

      toast.success("Goals saved!", {
        description: `Your ${year} targets are updated.`,
      });
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  async function handleClear() {
    if (!initialGoals && spendingBudget === "" && maxConcerts === "") return;

    setLoading(true);
    setError(null);
    try {
      const { error: deleteError } = await supabase
        .from("concert_goals")
        .delete()
        .eq("goal_year", year);

      if (deleteError) {
        setError(deleteError.message);
        toast.error("Could not clear goals", { description: deleteError.message });
        return;
      }

      setSpendingBudget("");
      setMaxConcerts("");
      toast.success("Goals cleared", {
        description: `No targets set for ${year}.`,
      });
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  const yearOptions = goalYearOptions(currentCalendarYear());

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && <AlertBanner variant="error">{error}</AlertBanner>}

      <section className="app-card">
        <div className="card-body gap-4">
          <h2 className="section-title">Year</h2>
          <p className="text-sm text-base-content/70">
            Goals apply to concerts whose date falls in this calendar year.
          </p>
          <label className="form-control w-full max-w-xs">
            <span className="label-text">Goal year</span>
            <select
              className="select select-bordered w-full"
              value={year}
              onChange={(e) => setYear(parseInt(e.target.value, 10))}
            >
              {yearOptions.map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
          </label>
        </div>
      </section>

      <section className="app-card">
        <div className="card-body gap-4">
          <h2 className="section-title">Spending budget</h2>
          <p className="text-sm text-base-content/70">
            Optional cap on total concert spending for the year (all cost fields
            combined).
          </p>
          <MoneyInput
            label="Yearly spending limit (USD)"
            value={spendingBudget}
            onChange={setSpendingBudget}
          />
        </div>
      </section>

      <section className="app-card">
        <div className="card-body gap-4">
          <h2 className="section-title">Concert count</h2>
          <p className="text-sm text-base-content/70">
            Optional limit on how many shows you plan to attend this year.
          </p>
          <label className="form-control w-full max-w-xs">
            <span className="label-text">Max concerts per year</span>
            <input
              type="number"
              min={1}
              step={1}
              className="input input-bordered w-full"
              value={maxConcerts}
              onChange={(e) => setMaxConcerts(e.target.value)}
              placeholder="e.g. 6"
            />
          </label>
        </div>
      </section>

      <div className="flex flex-wrap gap-2">
        <LoadingButton type="submit" loading={loading} className="btn-wide">
          Save goals
        </LoadingButton>
        <button
          type="button"
          className="btn btn-ghost"
          disabled={loading}
          onClick={handleClear}
        >
          Clear {year} goals
        </button>
      </div>
    </form>
  );
}
