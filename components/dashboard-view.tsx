"use client";

import type { ConcertRow } from "@/lib/types";
import {
  funPerDollar,
  funPointsPer100,
  toNumber,
  totalCost,
} from "@/lib/concert-math";
import { formatMoney, formatNumber } from "@/lib/format";
import Link from "next/link";
import { useMemo } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

function truncate(s: string, max = 18) {
  if (s.length <= max) return s;
  return `${s.slice(0, max - 1)}…`;
}

function compareNewer(a: ConcertRow, b: ConcertRow) {
  if (a.concert_date !== b.concert_date) {
    return a.concert_date > b.concert_date ? 1 : -1;
  }
  if (a.created_at !== b.created_at) {
    return a.created_at > b.created_at ? 1 : -1;
  }
  return 0;
}

/** Highest score wins; ties pick the newer concert (by date, then saved time). */
function pickMaxBy(
  rows: ConcertRow[],
  score: (r: ConcertRow) => number | null,
): ConcertRow | null {
  let best: ConcertRow | null = null;
  let bestScore = -Infinity;
  for (const r of rows) {
    const s = score(r);
    if (s === null || !Number.isFinite(s)) continue;
    if (
      s > bestScore ||
      (s === bestScore && best && compareNewer(r, best) > 0)
    ) {
      bestScore = s;
      best = r;
    }
  }
  return best;
}

export function DashboardView({ concerts }: { concerts: ConcertRow[] }) {
  const stats = useMemo(() => {
    const n = concerts.length;
    if (n === 0) {
      return {
        n: 0,
        totalSpent: 0,
        avgCost: 0,
        avgFun: 0,
        avgCostPerHour: null as number | null,
        bestValue: null as ConcertRow | null,
        mostExpensive: null as ConcertRow | null,
        highestFun: null as ConcertRow | null,
      };
    }

    const totals = concerts.map((c) => totalCost(c));
    const totalSpent = totals.reduce((a, b) => a + b, 0);
    const avgCost = totalSpent / n;
    const avgFun =
      concerts.reduce((sum, c) => sum + c.fun_rating, 0) / n;

    const hoursSum = concerts.reduce(
      (sum, c) => sum + Math.max(0, toNumber(c.hours_at_event)),
      0,
    );
    const avgCostPerHour =
      hoursSum > 0 ? totalSpent / hoursSum : null;

    const bestValue = pickMaxBy(concerts, (c) => {
      const t = totalCost(c);
      if (t <= 0) return null;
      return funPerDollar(c);
    });

    const mostExpensive = pickMaxBy(concerts, (c) => totalCost(c));

    const highestFun = pickMaxBy(concerts, (c) => c.fun_rating);

    return {
      n,
      totalSpent,
      avgCost,
      avgFun,
      avgCostPerHour,
      bestValue,
      mostExpensive,
      highestFun,
    };
  }, [concerts]);

  const categoryChart = useMemo(() => {
    const sums = {
      Tickets: 0,
      Fees: 0,
      Parking: 0,
      "Food & drink": 0,
      Merch: 0,
      Lodging: 0,
      "Travel / gas": 0,
      Other: 0,
    };
    for (const c of concerts) {
      sums.Tickets += toNumber(c.ticket_cost);
      sums.Fees += toNumber(c.ticket_fees);
      sums.Parking += toNumber(c.parking_cost);
      sums["Food & drink"] += toNumber(c.food_drink_cost);
      sums.Merch += toNumber(c.merchandise_cost);
      sums.Lodging += toNumber(c.lodging_cost);
      sums["Travel / gas"] += toNumber(c.travel_cost);
      sums.Other += toNumber(c.other_cost);
    }
    return Object.entries(sums).map(([name, amount]) => ({ name, amount }));
  }, [concerts]);

  const perConcertCharts = useMemo(() => {
    return concerts.map((c) => {
      const t = totalCost(c);
      const fp = funPointsPer100(c);
      return {
        id: c.id,
        name: truncate(c.concert_name),
        fullName: c.concert_name,
        totalCost: t,
        fun: c.fun_rating,
        funPointsPer100: fp,
      };
    });
  }, [concerts]);

  if (concerts.length === 0) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Dashboard</h1>
          <p className="opacity-70 mt-1">
            Once you log a few shows, this page fills up with totals and charts.
          </p>
        </div>
        <div className="card bg-base-100 border border-base-300 shadow-inner">
          <div className="card-body items-center text-center gap-3 py-16">
            <h2 className="card-title">No concerts logged yet</h2>
            <p className="max-w-md opacity-80">
              No concerts logged yet. Add your first concert to start seeing your
              dashboard.
            </p>
            <Link href="/concerts/new" className="btn btn-primary">
              Add your first concert
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Dashboard</h1>
        <p className="opacity-70 mt-1">
          Big-picture numbers from every concert you have saved.
        </p>
      </div>

      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <div className="stats shadow bg-base-100 border border-base-300">
          <div className="stat">
            <div className="stat-title">Total concerts</div>
            <div className="stat-value text-primary">{stats.n}</div>
          </div>
        </div>
        <div className="stats shadow bg-base-100 border border-base-300">
          <div className="stat">
            <div className="stat-title">Total spent</div>
            <div className="stat-value text-lg sm:text-2xl">
              {formatMoney(stats.totalSpent)}
            </div>
          </div>
        </div>
        <div className="stats shadow bg-base-100 border border-base-300">
          <div className="stat">
            <div className="stat-title">Avg cost / concert</div>
            <div className="stat-value text-lg sm:text-2xl">
              {formatMoney(stats.avgCost)}
            </div>
          </div>
        </div>
        <div className="stats shadow bg-base-100 border border-base-300">
          <div className="stat">
            <div className="stat-title">Avg fun rating</div>
            <div className="stat-value">{formatNumber(stats.avgFun, 1)} / 10</div>
          </div>
        </div>
      </section>

      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        <div className="stats shadow bg-base-100 border border-base-300">
          <div className="stat">
            <div className="stat-title">Avg cost per hour</div>
            <div className="stat-value text-lg">
              {stats.avgCostPerHour === null
                ? "—"
                : formatMoney(stats.avgCostPerHour)}
            </div>
            <div className="stat-desc">Total spent ÷ total hours at shows</div>
          </div>
        </div>
        <div className="stats shadow bg-base-100 border border-base-300">
          <div className="stat">
            <div className="stat-title">Best value concert</div>
            <div className="stat-value text-base leading-snug">
              {stats.bestValue
                ? stats.bestValue.concert_name
                : "Not enough data"}
            </div>
            <div className="stat-desc text-xs">
              Highest fun-per-dollar among shows with a cost greater than $0.
            </div>
          </div>
        </div>
        <div className="stats shadow bg-base-100 border border-base-300">
          <div className="stat">
            <div className="stat-title">Most expensive</div>
            <div className="stat-value text-base leading-snug">
              {stats.mostExpensive
                ? `${stats.mostExpensive.concert_name} (${formatMoney(totalCost(stats.mostExpensive))})`
                : "—"}
            </div>
          </div>
        </div>
        <div className="stats shadow bg-base-100 border border-base-300 sm:col-span-2 xl:col-span-1">
          <div className="stat">
            <div className="stat-title">Highest fun rating</div>
            <div className="stat-value text-base leading-snug">
              {stats.highestFun
                ? `${stats.highestFun.concert_name} (${stats.highestFun.fun_rating}/10)`
                : "—"}
            </div>
          </div>
        </div>
      </section>

      <section className="grid gap-6">
        <div className="card bg-base-100 border border-base-300 shadow">
          <div className="card-body">
            <h2 className="card-title">Spending by cost category</h2>
            <p className="text-sm opacity-70 mb-2">
              Adds up every dollar field across all your concerts.
            </p>
            <div className="h-80 w-full min-w-0">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  layout="vertical"
                  data={categoryChart}
                  margin={{ top: 8, right: 16, left: 8, bottom: 8 }}
                >
                  <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                  <XAxis
                    type="number"
                    tickFormatter={(v) => `$${formatNumber(Number(v), 0)}`}
                  />
                  <YAxis type="category" dataKey="name" width={100} />
                  <Tooltip
                    formatter={(value) =>
                      formatMoney(Number(value ?? 0))
                    }
                  />
                  <Bar dataKey="amount" name="Spent" fill="#6366f1" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        <div className="card bg-base-100 border border-base-300 shadow">
          <div className="card-body">
            <h2 className="card-title">Total cost by concert</h2>
            <div className="h-80 w-full min-w-0">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={perConcertCharts}
                  margin={{ top: 8, right: 8, left: 0, bottom: 64 }}
                >
                  <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                  <XAxis
                    dataKey="name"
                    interval={0}
                    angle={-35}
                    textAnchor="end"
                    height={70}
                  />
                  <YAxis tickFormatter={(v) => `$${v}`} />
                  <Tooltip
                    formatter={(value) =>
                      formatMoney(Number(value ?? 0))
                    }
                    labelFormatter={(_, payload) =>
                      payload?.[0]?.payload?.fullName ?? ""
                    }
                  />
                  <Bar dataKey="totalCost" fill="#a855f7" name="Total" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <div className="card bg-base-100 border border-base-300 shadow">
            <div className="card-body">
              <h2 className="card-title">Fun rating by concert</h2>
              <div className="h-72 w-full min-w-0">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={perConcertCharts}
                    margin={{ top: 8, right: 8, left: 0, bottom: 64 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                    <XAxis
                      dataKey="name"
                      interval={0}
                      angle={-35}
                      textAnchor="end"
                      height={70}
                    />
                    <YAxis domain={[0, 10]} />
                    <Tooltip
                      formatter={(value) => `${String(value)} / 10`}
                      labelFormatter={(_, payload) =>
                        payload?.[0]?.payload?.fullName ?? ""
                      }
                    />
                    <Bar dataKey="fun" fill="#22c55e" name="Fun" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          <div className="card bg-base-100 border border-base-300 shadow">
            <div className="card-body">
              <h2 className="card-title">Fun points per $100 by concert</h2>
              <p className="text-xs opacity-70">
                Formula: (fun rating ÷ total cost) × 100. Only shows concerts
                with total cost greater than $0.
              </p>
              <div className="h-72 w-full min-w-0">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={perConcertCharts.filter(
                      (d) => d.funPointsPer100 !== null,
                    )}
                    margin={{ top: 8, right: 8, left: 0, bottom: 64 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                    <XAxis
                      dataKey="name"
                      interval={0}
                      angle={-35}
                      textAnchor="end"
                      height={70}
                    />
                    <YAxis />
                    <Tooltip
                      formatter={(value) =>
                        `${formatNumber(Number(value ?? 0), 2)} pts / $100`
                      }
                      labelFormatter={(_, payload) =>
                        payload?.[0]?.payload?.fullName ?? ""
                      }
                    />
                    <Bar
                      dataKey="funPointsPer100"
                      fill="#f97316"
                      name="Fun / $100"
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
