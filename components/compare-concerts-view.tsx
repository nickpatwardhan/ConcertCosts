"use client";

import {
  COST_METRICS,
  SUMMARY_METRICS,
  compareWinner,
  type CompareMetric,
} from "@/lib/compare-metrics";
import { totalCost } from "@/lib/concert-math";
import { formatConcertDate, formatMoney } from "@/lib/format";
import type { ConcertRow } from "@/lib/types";
import { ArrowLeftRight, Trophy } from "lucide-react";
import Link from "next/link";

type CompareConcertsViewProps = {
  concertA: ConcertRow;
  concertB: ConcertRow;
};

function ConcertHeader({
  concert,
  side,
}: {
  concert: ConcertRow;
  side: "a" | "b";
}) {
  const total = totalCost(concert);
  const accent = side === "a" ? "border-l-primary" : "border-l-secondary";

  return (
    <div className={`app-card border-l-4 ${accent}`}>
      <div className="card-body gap-1">
        <p className="text-xs uppercase tracking-wide text-base-content/60">
          {side === "a" ? "Concert A" : "Concert B"}
        </p>
        <h2 className="text-lg font-bold leading-tight">{concert.concert_name}</h2>
        <p className="text-base-content/80">{concert.artist}</p>
        <p className="text-sm text-base-content/60">
          {concert.venue} · {concert.city}, {concert.state}
        </p>
        <p className="text-sm text-base-content/60">
          {formatConcertDate(concert.concert_date)}
        </p>
        <div className="flex flex-wrap gap-2 pt-2">
          <span className="badge badge-primary tabular-nums">
            {formatMoney(total)}
          </span>
          <span className="badge badge-secondary">
            Fun {concert.fun_rating}/10
          </span>
        </div>
        <Link
          href={`/concerts/${concert.id}/edit`}
          className="btn btn-ghost btn-xs w-fit mt-1"
        >
          Edit details
        </Link>
      </div>
    </div>
  );
}

function CompareTable({
  title,
  metrics,
  concertA,
  concertB,
}: {
  title: string;
  metrics: CompareMetric[];
  concertA: ConcertRow;
  concertB: ConcertRow;
}) {
  return (
    <section className="app-card overflow-hidden">
      <div className="card-body gap-4 p-0 sm:p-6">
        <h3 className="section-title px-4 pt-4 sm:px-0 sm:pt-0">{title}</h3>
        <div className="overflow-x-auto">
          <table className="table table-sm md:table-md">
            <thead>
              <tr className="text-base-content/70">
                <th className="w-[38%]">{concertA.concert_name}</th>
                <th className="text-center w-[24%]">Metric</th>
                <th className="w-[38%] text-right">{concertB.concert_name}</th>
              </tr>
            </thead>
            <tbody>
              {metrics.map((metric) => {
                const winner = compareWinner(metric, concertA, concertB);
                const valueA = metric.format(concertA);
                const valueB = metric.format(concertB);

                return (
                  <tr key={metric.id}>
                    <td
                      className={
                        winner === "a"
                          ? "font-semibold bg-success/10"
                          : undefined
                      }
                    >
                      <span className="flex items-center gap-1.5">
                        {winner === "a" && (
                          <Trophy
                            className="h-3.5 w-3.5 text-success shrink-0"
                            aria-label="Better on this metric"
                          />
                        )}
                        <span className="tabular-nums">{valueA}</span>
                      </span>
                    </td>
                    <td className="text-center text-xs sm:text-sm text-base-content/70">
                      {metric.label}
                      {metric.better === "lower" && (
                        <span className="block text-[10px] opacity-70">
                          lower is better
                        </span>
                      )}
                      {metric.better === "higher" && (
                        <span className="block text-[10px] opacity-70">
                          higher is better
                        </span>
                      )}
                    </td>
                    <td
                      className={`text-right ${
                        winner === "b"
                          ? "font-semibold bg-success/10"
                          : undefined
                      }`}
                    >
                      <span className="flex items-center justify-end gap-1.5">
                        <span className="tabular-nums">{valueB}</span>
                        {winner === "b" && (
                          <Trophy
                            className="h-3.5 w-3.5 text-success shrink-0"
                            aria-label="Better on this metric"
                          />
                        )}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}

function ValueSummary({
  concertA,
  concertB,
}: {
  concertA: ConcertRow;
  concertB: ConcertRow;
}) {
  const valueMetrics = SUMMARY_METRICS.filter((m) =>
    ["fun_rating", "fun_per_100", "cost_per_hour", "total"].includes(m.id),
  );

  let winsA = 0;
  let winsB = 0;
  for (const m of valueMetrics) {
    const w = compareWinner(m, concertA, concertB);
    if (w === "a") winsA++;
    if (w === "b") winsB++;
  }

  let headline: string;
  if (winsA > winsB) {
    headline = `${concertA.concert_name} leads on value metrics`;
  } else if (winsB > winsA) {
    headline = `${concertB.concert_name} leads on value metrics`;
  } else {
    headline = "It’s a close call on value metrics";
  }

  return (
    <div className="alert bg-base-200/80 border border-base-300/60">
      <ArrowLeftRight className="h-5 w-5 shrink-0" aria-hidden />
      <div>
        <p className="font-medium">{headline}</p>
        <p className="text-sm text-base-content/70">
          Based on total cost, cost per hour, fun rating, and fun points per
          $100. Trophies mark the better side for each row.
        </p>
      </div>
    </div>
  );
}

export function CompareConcertsView({
  concertA,
  concertB,
}: CompareConcertsViewProps) {
  return (
    <div className="space-y-6">
      <div className="grid lg:grid-cols-2 gap-4">
        <ConcertHeader concert={concertA} side="a" />
        <ConcertHeader concert={concertB} side="b" />
      </div>

      <ValueSummary concertA={concertA} concertB={concertB} />

      <CompareTable
        title="Overview"
        metrics={SUMMARY_METRICS}
        concertA={concertA}
        concertB={concertB}
      />

      <CompareTable
        title="Cost breakdown"
        metrics={COST_METRICS}
        concertA={concertA}
        concertB={concertB}
      />

      {(concertA.notes || concertB.notes) && (
        <section className="grid lg:grid-cols-2 gap-4">
          <div className="app-card">
            <div className="card-body gap-2">
              <h3 className="section-title text-sm">Notes — {concertA.concert_name}</h3>
              <p className="text-sm text-base-content/80 whitespace-pre-wrap">
                {concertA.notes || "No notes."}
              </p>
            </div>
          </div>
          <div className="app-card">
            <div className="card-body gap-2">
              <h3 className="section-title text-sm">Notes — {concertB.concert_name}</h3>
              <p className="text-sm text-base-content/80 whitespace-pre-wrap">
                {concertB.notes || "No notes."}
              </p>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
