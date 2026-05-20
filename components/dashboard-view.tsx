"use client";

import { GoalsProgress } from "@/components/goals-progress";
import type { ConcertGoalsRow, ConcertRow } from "@/lib/types";
import {
  funPerDollar,
  funPointsPer100,
  toNumber,
  totalCost,
} from "@/lib/concert-math";
import { PageHeader } from "@/components/ui/page-header";
import { EmptyState } from "@/components/ui/empty-state";
import { useChartColors } from "@/hooks/use-chart-colors";
import { formatMoney, formatNumber } from "@/lib/format";
import { motion } from "motion/react";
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

const BAR_RADIUS: [number, number, number, number] = [4, 4, 0, 0];

type DashboardViewProps = {
  concerts: ConcertRow[];
  goals: ConcertGoalsRow | null;
  goalYear: number;
};

export function DashboardView({ concerts, goals, goalYear }: DashboardViewProps) {
  const colors = useChartColors();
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
        <PageHeader
          title="Dashboard"
          subtitle="Once you log a few shows, this page fills up with totals and charts."
        />
        <GoalsProgress
          concerts={concerts}
          goals={goals}
          year={goalYear}
          compact
        />
        <EmptyState />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <PageHeader
        title="Dashboard"
        subtitle="Big-picture numbers from every concert you have saved."
      />

      <GoalsProgress
        concerts={concerts}
        goals={goals}
        year={goalYear}
        compact
      />

      {concerts.length === 1 && (
        <p className="text-sm text-base-content/70 rounded-xl bg-base-100 border border-base-300/60 px-4 py-3">
          Add more shows to compare trends across concerts.
        </p>
      )}

      <section className="app-card">
        <div className="card-body p-0">
          <div className="stats stats-vertical sm:stats-horizontal w-full">
            {[
              { label: "Total concerts", value: String(stats.n), accent: true },
              { label: "Total spent", value: formatMoney(stats.totalSpent) },
              { label: "Avg cost / concert", value: formatMoney(stats.avgCost) },
              {
                label: "Avg fun rating",
                value: `${formatNumber(stats.avgFun, 1)} / 10`,
              },
            ].map((item, i) => (
              <motion.div
                key={item.label}
                className="stat border-b sm:border-b-0 sm:border-r border-base-300/50 last:border-0 px-4 py-3"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
              >
                <div className="stat-title text-xs">{item.label}</div>
                <div
                  className={`stat-number ${item.accent ? "text-primary" : ""}`}
                >
                  {item.value}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="grid gap-3 sm:grid-cols-2">
        {[
          {
            label: "Avg cost per hour",
            value:
              stats.avgCostPerHour === null
                ? "—"
                : formatMoney(stats.avgCostPerHour),
            desc: "Total spent ÷ total hours at shows",
          },
          {
            label: "Best value concert",
            value: stats.bestValue?.concert_name ?? "Not enough data",
            desc: "Highest fun-per-dollar (cost > $0)",
          },
          {
            label: "Most expensive",
            value: stats.mostExpensive
              ? `${stats.mostExpensive.concert_name} (${formatMoney(totalCost(stats.mostExpensive))})`
              : "—",
          },
          {
            label: "Highest fun rating",
            value: stats.highestFun
              ? `${stats.highestFun.concert_name} (${stats.highestFun.fun_rating}/10)`
              : "—",
          },
        ].map((item, i) => (
          <motion.div
            key={item.label}
            className="app-card"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 + i * 0.05 }}
          >
            <div className="card-body py-4">
              <p className="text-xs uppercase tracking-wide text-base-content/60">
                {item.label}
              </p>
              <p className="font-semibold text-base leading-snug mt-1">
                {item.value}
              </p>
              {item.desc && (
                <p className="text-xs text-base-content/60 mt-1">{item.desc}</p>
              )}
            </div>
          </motion.div>
        ))}
      </section>

      <section className="grid gap-6">
        <div className="app-card">
          <div className="card-body">
            <h2 className="section-title">Spending by cost category</h2>
            <p className="text-sm text-base-content/70 mb-2">
              Adds up every dollar field across all your concerts.
            </p>
            <div className="h-56 md:h-80 w-full min-w-0 overflow-x-auto">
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
                  <Bar
                    dataKey="amount"
                    name="Spent"
                    fill={colors.primary}
                    radius={BAR_RADIUS}
                    animationDuration={600}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        <div className="app-card">
          <div className="card-body">
            <h2 className="section-title">Total cost by concert</h2>
            <div className="h-56 md:h-80 w-full min-w-0 overflow-x-auto">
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
                  <Bar
                    dataKey="totalCost"
                    fill={colors.secondary}
                    name="Total"
                    radius={BAR_RADIUS}
                    animationDuration={600}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <div className="app-card">
            <div className="card-body">
              <h2 className="section-title">Fun rating by concert</h2>
              <div className="h-56 md:h-72 w-full min-w-0 overflow-x-auto">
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
                    <Bar
                      dataKey="fun"
                      fill={colors.accent}
                      name="Fun"
                      radius={BAR_RADIUS}
                      animationDuration={600}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          <div className="app-card">
            <div className="card-body">
              <h2 className="section-title">Fun points per $100 by concert</h2>
              <p className="text-xs text-base-content/70">
                Formula: (fun rating ÷ total cost) × 100. Only shows concerts
                with total cost greater than $0.
              </p>
              <div className="h-56 md:h-72 w-full min-w-0 overflow-x-auto">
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
                      fill={colors.info}
                      name="Fun / $100"
                      radius={BAR_RADIUS}
                      animationDuration={600}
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
