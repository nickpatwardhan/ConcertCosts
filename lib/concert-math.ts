import type { ConcertRow } from "@/lib/types";

export function toNumber(value: string | number | null | undefined): number {
  if (value === null || value === undefined) return 0;
  if (typeof value === "number") return Number.isFinite(value) ? value : 0;
  const n = parseFloat(String(value));
  return Number.isFinite(n) ? n : 0;
}

/** Sum of all dollar fields for one concert. */
export function totalCost(row: ConcertRow): number {
  return (
    toNumber(row.ticket_cost) +
    toNumber(row.ticket_fees) +
    toNumber(row.parking_cost) +
    toNumber(row.food_drink_cost) +
    toNumber(row.merchandise_cost) +
    toNumber(row.lodging_cost) +
    toNumber(row.travel_cost) +
    toNumber(row.other_cost)
  );
}

export function costPerHour(row: ConcertRow): number | null {
  const hours = toNumber(row.hours_at_event);
  if (hours <= 0) return null;
  const total = totalCost(row);
  return total / hours;
}

/** (fun_rating / total_cost) * 100 — higher means more “fun per hundred dollars”. */
export function funPointsPer100(row: ConcertRow): number | null {
  const total = totalCost(row);
  if (total <= 0) return null;
  return (row.fun_rating / total) * 100;
}

/** fun_rating / total_cost — higher is better value. */
export function funPerDollar(row: ConcertRow): number | null {
  const total = totalCost(row);
  if (total <= 0) return null;
  return row.fun_rating / total;
}
