"use client";

import type { ConcertRow } from "@/lib/types";
import { createClient } from "@/lib/supabase/client";
import {
  costPerHour,
  funPointsPer100,
  toNumber,
  totalCost,
} from "@/lib/concert-math";
import { formatConcertDate, formatMoney, formatNumber } from "@/lib/format";
import { Clock, Pencil, Sparkles, Ticket, Trash2 } from "lucide-react";
import { motion } from "motion/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { toast } from "sonner";

const CATEGORY_LABELS: {
  key: keyof Pick<
    ConcertRow,
    | "ticket_cost"
    | "ticket_fees"
    | "parking_cost"
    | "food_drink_cost"
    | "merchandise_cost"
    | "lodging_cost"
    | "travel_cost"
    | "other_cost"
  >;
  label: string;
}[] = [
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
  return CATEGORY_LABELS.map(({ key, label }) => ({
    label,
    value: toNumber(row[key]),
  }))
    .filter((x) => x.value > 0)
    .sort((a, b) => b.value - a.value)
    .slice(0, limit);
}

type ConcertCardProps = {
  concert: ConcertRow;
  index?: number;
};

export function ConcertCard({ concert, index = 0 }: ConcertCardProps) {
  const router = useRouter();
  const supabase = createClient();
  const modalRef = useRef<HTMLDialogElement>(null);
  const [deleting, setDeleting] = useState(false);

  const total = totalCost(concert);
  const cph = costPerHour(concert);
  const fp100 = funPointsPer100(concert);
  const tops = topCategories(concert);

  async function handleDelete() {
    setDeleting(true);
    try {
      const { error } = await supabase
        .from("concerts")
        .delete()
        .eq("id", concert.id);

      if (error) {
        toast.error("Could not delete concert", { description: error.message });
        return;
      }

      modalRef.current?.close();
      toast.success("Concert deleted", {
        description: `${concert.concert_name} was removed from your list.`,
      });
      router.refresh();
    } finally {
      setDeleting(false);
    }
  }

  return (
    <>
      <motion.article
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: index * 0.05, duration: 0.35 }}
        className="app-card-interactive"
      >
        <div className="card-body gap-3">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <h2 className="text-xl font-bold leading-tight truncate">
                  {concert.concert_name}
                </h2>
                <span className="badge badge-ghost badge-sm shrink-0">
                  {formatConcertDate(concert.concert_date)}
                </span>
              </div>
              <p className="text-base-content/80">{concert.artist}</p>
              <p className="text-sm text-base-content/60">
                {concert.venue} · {concert.city}, {concert.state}
              </p>
            </div>
            <div className="flex flex-wrap gap-2 sm:justify-end shrink-0">
              <span className="badge badge-primary badge-lg tabular-nums">
                {formatMoney(total)}
              </span>
              <span className="badge badge-secondary badge-lg">
                Fun {concert.fun_rating}/10
              </span>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-3 text-sm">
            <div className="rounded-xl bg-base-200/80 p-3 flex gap-2 items-start">
              <Clock
                className="h-4 w-4 text-primary shrink-0 mt-0.5"
                aria-hidden
              />
              <div>
                <p className="text-xs uppercase text-base-content/60">
                  Cost per hour
                </p>
                <p className="font-semibold tabular-nums">
                  {cph === null ? "—" : formatMoney(cph)}
                </p>
              </div>
            </div>
            <div className="rounded-xl bg-base-200/80 p-3 flex gap-2 items-start">
              <Sparkles
                className="h-4 w-4 text-secondary shrink-0 mt-0.5"
                aria-hidden
              />
              <div>
                <p className="text-xs uppercase text-base-content/60">
                  Fun points per $100
                </p>
                <p className="font-semibold tabular-nums">
                  {fp100 === null
                    ? "—"
                    : `${formatNumber(fp100, 2)} pts / $100`}
                </p>
              </div>
            </div>
          </div>

          <div>
            <div className="flex items-center gap-1 text-xs uppercase text-base-content/60 mb-1">
              <Ticket className="h-3.5 w-3.5" aria-hidden />
              Main cost categories
            </div>
            {tops.length === 0 ? (
              <p className="text-sm text-base-content/60">
                No individual costs entered.
              </p>
            ) : (
              <ul className="flex flex-wrap gap-2">
                {tops.map((t) => (
                  <li
                    key={t.label}
                    className="badge badge-outline tabular-nums"
                  >
                    {t.label}: {formatMoney(t.value)}
                  </li>
                ))}
              </ul>
            )}
          </div>

          {concert.notes && (
            <div className="rounded-xl border border-dashed border-base-300/80 p-3 text-sm bg-base-200/30">
              <span className="font-medium">Notes: </span>
              {concert.notes}
            </div>
          )}

          <div className="card-actions justify-end pt-1 border-t border-base-300/50">
            <Link
              href={`/concerts/${concert.id}/edit`}
              className="btn btn-ghost btn-sm gap-1"
            >
              <Pencil className="h-4 w-4" aria-hidden />
              Edit
            </Link>
            <button
              type="button"
              className="btn btn-ghost btn-sm text-error gap-1"
              onClick={() => modalRef.current?.showModal()}
            >
              <Trash2 className="h-4 w-4" aria-hidden />
              Delete
            </button>
          </div>
        </div>
      </motion.article>

      <dialog ref={modalRef} className="modal">
        <div className="modal-box">
          <h3 className="font-bold text-lg">Delete this concert?</h3>
          <p className="py-2 text-base-content/80">
            <span className="font-medium">{concert.concert_name}</span> will be
            removed permanently. This cannot be undone.
          </p>
          <div className="modal-action">
            <form method="dialog">
              <button type="submit" className="btn btn-ghost" disabled={deleting}>
                Cancel
              </button>
            </form>
            <button
              type="button"
              className="btn btn-error"
              disabled={deleting}
              onClick={handleDelete}
            >
              {deleting ? (
                <span className="loading loading-spinner loading-sm" />
              ) : (
                "Delete"
              )}
            </button>
          </div>
        </div>
        <form method="dialog" className="modal-backdrop">
          <button type="submit" aria-label="Close delete dialog">
            close
          </button>
        </form>
      </dialog>
    </>
  );
}
