import { COST_FIELDS } from "@/lib/concert-form-state";
import {
  costPerHour,
  funPointsPer100,
  toNumber,
  totalCost,
} from "@/lib/concert-math";
import { formatMoney, formatNumber } from "@/lib/format";
import type { ConcertRow } from "@/lib/types";

export type CompareBetter = "lower" | "higher" | "none";

export type CompareMetric = {
  id: string;
  label: string;
  format: (row: ConcertRow) => string;
  raw: (row: ConcertRow) => number | null;
  better: CompareBetter;
};

export const SUMMARY_METRICS: CompareMetric[] = [
  {
    id: "total",
    label: "Total cost",
    format: (r) => formatMoney(totalCost(r)),
    raw: (r) => totalCost(r),
    better: "lower",
  },
  {
    id: "cost_per_hour",
    label: "Cost per hour",
    format: (r) => {
      const v = costPerHour(r);
      return v === null ? "—" : formatMoney(v);
    },
    raw: costPerHour,
    better: "lower",
  },
  {
    id: "fun_rating",
    label: "Fun rating",
    format: (r) => `${r.fun_rating} / 10`,
    raw: (r) => r.fun_rating,
    better: "higher",
  },
  {
    id: "fun_per_100",
    label: "Fun points per $100",
    format: (r) => {
      const v = funPointsPer100(r);
      return v === null ? "—" : `${formatNumber(v, 2)} pts`;
    },
    raw: funPointsPer100,
    better: "higher",
  },
  {
    id: "hours",
    label: "Hours at event",
    format: (r) => {
      const h = toNumber(r.hours_at_event);
      return h <= 0 ? "—" : formatNumber(h, 2);
    },
    raw: (r) => {
      const h = toNumber(r.hours_at_event);
      return h <= 0 ? null : h;
    },
    better: "none",
  },
  {
    id: "distance",
    label: "Distance from home",
    format: (r) => {
      const d = toNumber(r.distance_from_home);
      return d <= 0 ? "—" : `${formatNumber(d, 1)} mi`;
    },
    raw: (r) => {
      const d = toNumber(r.distance_from_home);
      return d <= 0 ? null : d;
    },
    better: "lower",
  },
];

export const COST_METRICS: CompareMetric[] = COST_FIELDS.map(([key, label]) => ({
  id: key,
  label,
  format: (r) => formatMoney(toNumber(r[key])),
  raw: (r) => {
    const v = toNumber(r[key]);
    return v <= 0 ? null : v;
  },
  better: "lower" as const,
}));

/** Which side wins for this metric, or null if tied / not comparable. */
export function compareWinner(
  metric: CompareMetric,
  a: ConcertRow,
  b: ConcertRow,
): "a" | "b" | null {
  if (metric.better === "none") return null;

  const va = metric.raw(a);
  const vb = metric.raw(b);
  if (va === null || vb === null) return null;
  if (va === vb) return null;

  if (metric.better === "lower") return va < vb ? "a" : "b";
  return va > vb ? "a" : "b";
}

export function concertOptionLabel(c: ConcertRow): string {
  return `${c.concert_name} · ${c.artist}`;
}
