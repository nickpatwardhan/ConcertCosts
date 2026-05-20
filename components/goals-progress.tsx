"use client";

import {
  computeYearGoalsProgress,
  type YearGoalsProgress,
} from "@/lib/goals-math";
import type { ConcertGoalsRow, ConcertRow } from "@/lib/types";
import { formatMoney } from "@/lib/format";
import { Target } from "lucide-react";
import Link from "next/link";

type GoalsProgressProps = {
  concerts: ConcertRow[];
  goals: ConcertGoalsRow | null;
  year: number;
  compact?: boolean;
};

function progressBarClass(percent: number, over: boolean) {
  if (over) return "progress-error";
  if (percent >= 90) return "progress-warning";
  return "progress-primary";
}

function ProgressBlock({
  title,
  primary,
  secondary,
  percent,
  over,
}: {
  title: string;
  primary: string;
  secondary: string;
  percent: number;
  over: boolean;
}) {
  const clamped = Math.min(percent, 100);

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p className="text-sm font-medium">{title}</p>
        <p className="text-xs text-base-content/60">{secondary}</p>
      </div>
      <p className="stat-number text-lg tabular-nums">{primary}</p>
      <progress
        className={`progress w-full ${progressBarClass(percent, over)}`}
        value={clamped}
        max={100}
        aria-label={title}
      />
      {over && (
        <p className="text-xs text-error font-medium">
          Over your goal — consider adjusting your budget or plan.
        </p>
      )}
    </div>
  );
}

export function GoalsProgress({
  concerts,
  goals,
  year,
  compact = false,
}: GoalsProgressProps) {
  const progress: YearGoalsProgress = computeYearGoalsProgress(
    concerts,
    goals,
    year,
  );

  if (!progress.hasAnyGoal) {
    return (
      <div className="app-card border border-dashed border-primary/30">
        <div className="card-body gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex gap-3 items-start">
            <Target className="h-6 w-6 text-primary shrink-0 mt-0.5" aria-hidden />
            <div>
              <h2 className="font-semibold">Set goals for {year}</h2>
              <p className="text-sm text-base-content/70">
                Add a yearly spending cap or a max number of shows, then track
                progress here and on your dashboard.
              </p>
            </div>
          </div>
          <Link href="/goals" className="btn btn-primary btn-sm shrink-0">
            Set goals
          </Link>
        </div>
      </div>
    );
  }

  return (
    <section className="app-card">
      <div className="card-body gap-5">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <h2 className="section-title flex items-center gap-2">
              <Target className="h-5 w-5 text-primary" aria-hidden />
              {year} goals
            </h2>
            {!compact && (
              <p className="text-sm text-base-content/70 mt-1">
                Based on concerts dated in {year} (
                {progress.concerts.length} show
                {progress.concerts.length === 1 ? "" : "s"} logged).
              </p>
            )}
          </div>
          <Link href="/goals" className="btn btn-ghost btn-sm">
            Edit goals
          </Link>
        </div>

        <div
          className={`grid gap-6 ${progress.spending && progress.shows ? "md:grid-cols-2" : ""}`}
        >
          {progress.spending && (
            <ProgressBlock
              title="Spending budget"
              primary={`${formatMoney(progress.spending.spent)} of ${formatMoney(progress.spending.budget)}`}
              secondary={
                progress.spending.overBudget
                  ? `${formatMoney(Math.abs(progress.spending.remaining))} over`
                  : `${formatMoney(Math.max(0, progress.spending.remaining))} left`
              }
              percent={progress.spending.percent}
              over={progress.spending.overBudget}
            />
          )}
          {progress.shows && (
            <ProgressBlock
              title="Concerts this year"
              primary={`${progress.shows.attended} of ${progress.shows.max} shows`}
              secondary={
                progress.shows.overLimit
                  ? `${progress.shows.attended - progress.shows.max} over limit`
                  : `${Math.max(0, progress.shows.remaining)} left to go`
              }
              percent={progress.shows.percent}
              over={progress.shows.overLimit}
            />
          )}
        </div>
      </div>
    </section>
  );
}
