import { totalCost, toNumber } from "@/lib/concert-math";
import type { ConcertGoalsRow, ConcertRow } from "@/lib/types";

export function concertYear(concert: ConcertRow): number {
  const y = parseInt(concert.concert_date.slice(0, 4), 10);
  return Number.isFinite(y) ? y : 0;
}

export function concertsInYear(
  concerts: ConcertRow[],
  year: number,
): ConcertRow[] {
  return concerts.filter((c) => concertYear(c) === year);
}

export type SpendingProgress = {
  spent: number;
  budget: number;
  percent: number;
  remaining: number;
  overBudget: boolean;
};

export type ShowsProgress = {
  attended: number;
  max: number;
  percent: number;
  remaining: number;
  overLimit: boolean;
};

export type YearGoalsProgress = {
  year: number;
  concerts: ConcertRow[];
  spending: SpendingProgress | null;
  shows: ShowsProgress | null;
  hasAnyGoal: boolean;
};

function spendingProgress(
  spent: number,
  budget: number,
): SpendingProgress {
  const percent = budget > 0 ? (spent / budget) * 100 : 0;
  return {
    spent,
    budget,
    percent,
    remaining: budget - spent,
    overBudget: spent > budget,
  };
}

function showsProgress(attended: number, max: number): ShowsProgress {
  const percent = max > 0 ? (attended / max) * 100 : 0;
  return {
    attended,
    max,
    percent,
    remaining: max - attended,
    overLimit: attended > max,
  };
}

export function computeYearGoalsProgress(
  concerts: ConcertRow[],
  goals: ConcertGoalsRow | null,
  year: number,
): YearGoalsProgress {
  const yearConcerts = concertsInYear(concerts, year);
  const spent = yearConcerts.reduce((sum, c) => sum + totalCost(c), 0);
  const attended = yearConcerts.length;

  const budget =
    goals?.spending_budget != null
      ? toNumber(goals.spending_budget)
      : null;
  const maxShows =
    goals?.max_concerts != null ? goals.max_concerts : null;

  const spending =
    budget != null && budget > 0
      ? spendingProgress(spent, budget)
      : null;
  const shows =
    maxShows != null && maxShows > 0
      ? showsProgress(attended, maxShows)
      : null;

  return {
    year,
    concerts: yearConcerts,
    spending,
    shows,
    hasAnyGoal: spending !== null || shows !== null,
  };
}

export function currentCalendarYear(): number {
  return new Date().getFullYear();
}

export function goalYearOptions(anchorYear = currentCalendarYear()): number[] {
  return [anchorYear - 1, anchorYear, anchorYear + 1];
}
