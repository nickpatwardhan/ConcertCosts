import type { ConcertRow } from "@/lib/types";
import {
  costPerHour,
  funPointsPer100,
  toNumber,
  totalCost,
} from "@/lib/concert-math";
import { formatMoney, formatNumber } from "@/lib/format";

const CATEGORY_LABELS: { key: keyof Pick<
  ConcertRow,
  | "ticket_cost"
  | "ticket_fees"
  | "parking_cost"
  | "food_drink_cost"
  | "merchandise_cost"
  | "lodging_cost"
  | "travel_cost"
  | "other_cost"
>; label: string }[] = [
  { key: "ticket_cost", label: "Tickets" },
  { key: "ticket_fees", label: "Fees" },
  { key: "parking_cost", label: "Parking" },
  { key: "food_drink_cost", label: "Food & drink" },
  { key: "merchandise_cost", label: "Merch" },
  { key: "lodging_cost", label: "Lodging" },
  { key: "travel_cost", label: "Travel / gas" },
  { key: "other_cost", label: "Other" },
];

function topCategories(row: ConcertRow, limit = 3) {
  const items = CATEGORY_LABELS.map(({ key, label }) => ({
    label,
    value: toNumber(row[key]),
  }))
    .filter((x) => x.value > 0)
    .sort((a, b) => b.value - a.value)
    .slice(0, limit);
  return items;
}

export function ConcertCard({ concert }: { concert: ConcertRow }) {
  const total = totalCost(concert);
  const cph = costPerHour(concert);
  const fp100 = funPointsPer100(concert);
  const tops = topCategories(concert);

  return (
    <div className="card bg-base-100 shadow border border-base-300">
      <div className="card-body gap-3">
        <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-2">
          <div>
            <h2 className="card-title text-xl leading-tight">
              {concert.concert_name}
            </h2>
            <p className="opacity-80">{concert.artist}</p>
            <p className="text-sm opacity-70">
              {concert.venue} · {concert.city}, {concert.state}
            </p>
            <p className="text-sm opacity-70">
              Date: {concert.concert_date}
            </p>
          </div>
          <div className="flex flex-wrap gap-2 md:justify-end">
            <div className="badge badge-primary badge-lg">
              Total {formatMoney(total)}
            </div>
            <div className="badge badge-secondary badge-lg">
              Fun {concert.fun_rating}/10
            </div>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-3 text-sm">
          <div className="rounded-lg bg-base-200 p-3">
            <div className="opacity-60 text-xs uppercase">Cost per hour</div>
            <div className="font-semibold">
              {cph === null ? "—" : formatMoney(cph)}
            </div>
          </div>
          <div className="rounded-lg bg-base-200 p-3">
            <div className="opacity-60 text-xs uppercase">
              Fun points per $100
            </div>
            <div className="font-semibold">
              {fp100 === null
                ? "—"
                : `${formatNumber(fp100, 2)} pts / $100`}
            </div>
          </div>
        </div>

        <div>
          <div className="text-xs uppercase opacity-60 mb-1">
            Main cost categories
          </div>
          {tops.length === 0 ? (
            <p className="text-sm opacity-70">No individual costs entered.</p>
          ) : (
            <ul className="flex flex-wrap gap-2">
              {tops.map((t) => (
                <li key={t.label} className="badge badge-outline">
                  {t.label}: {formatMoney(t.value)}
                </li>
              ))}
            </ul>
          )}
        </div>

        {concert.notes && (
          <div className="rounded-lg border border-dashed border-base-300 p-3 text-sm">
            <span className="font-medium">Notes: </span>
            {concert.notes}
          </div>
        )}
      </div>
    </div>
  );
}
