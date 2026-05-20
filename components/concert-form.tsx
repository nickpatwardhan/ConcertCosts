"use client";

import { createClient } from "@/lib/supabase/client";
import {
  COST_FIELDS,
  concertToForm,
  emptyConcertForm,
  formToRow,
  formTotal,
  type ConcertFormState,
} from "@/lib/concert-form-state";
import type { ConcertRow } from "@/lib/types";
import { PageHeader } from "@/components/ui/page-header";
import { AlertBanner } from "@/components/ui/alert-banner";
import { LoadingButton } from "@/components/ui/loading-button";
import { MoneyInput } from "@/components/ui/money-input";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useRef, useState } from "react";
import { toast } from "sonner";

type ConcertFormProps = {
  mode: "create" | "edit";
  concert?: ConcertRow;
};

export function ConcertForm({ mode, concert }: ConcertFormProps) {
  const router = useRouter();
  const supabase = createClient();
  const errorRef = useRef<HTMLDivElement>(null);
  const isEdit = mode === "edit";

  const [form, setForm] = useState<ConcertFormState>(() =>
    concert ? concertToForm(concert) : emptyConcertForm(),
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const total = useMemo(() => formTotal(form), [form]);

  function update<K extends keyof ConcertFormState>(
    key: K,
    value: ConcertFormState[K],
  ) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const row = formToRow(form);

      if (isEdit && concert) {
        const { error: updateError } = await supabase
          .from("concerts")
          .update(row)
          .eq("id", concert.id);

        if (updateError) {
          setError(updateError.message);
          toast.error("Could not update concert", {
            description: updateError.message,
          });
          errorRef.current?.scrollIntoView({
            behavior: "smooth",
            block: "center",
          });
          return;
        }
        toast.success("Concert updated!", {
          description: "Your changes are saved.",
        });
        router.push("/concerts");
        router.refresh();
        return;
      }

      const { error: insertError } = await supabase.from("concerts").insert(row);
      if (insertError) {
        setError(insertError.message);
        toast.error("Could not save concert", {
          description: insertError.message,
        });
        errorRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "center",
        });
        return;
      }
      toast.success("Concert saved!", {
        description: "Your show is on the list. Check My Concerts or the Dashboard.",
      });
      setForm(emptyConcertForm());
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  const submitLabel = isEdit ? "Save changes" : "Save concert";

  return (
    <div className="space-y-6 pb-20 md:pb-0">
      <PageHeader
        title={isEdit ? "Edit concert" : "Add a concert"}
        subtitle={
          isEdit
            ? "Update the details for this show. Only you can see these changes."
            : "Fill in what you remember — you can always add another show later."
        }
        action={
          isEdit ? (
            <Link href="/concerts" className="btn btn-ghost btn-sm">
              Back to list
            </Link>
          ) : undefined
        }
      />

      {error && (
        <div ref={errorRef}>
          <AlertBanner variant="error">{error}</AlertBanner>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <section className="app-card">
          <div className="card-body gap-4">
            <h2 className="section-title">Concert details</h2>
            <p className="text-sm text-base-content/70">
              The basics so you remember which night this was.
            </p>
            <div className="grid md:grid-cols-2 gap-4">
              <label className="form-control w-full">
                <span className="label-text">Concert name</span>
                <input
                  required
                  className="input input-bordered w-full"
                  value={form.concert_name}
                  onChange={(e) => update("concert_name", e.target.value)}
                  placeholder="e.g. Summer Nights Tour"
                />
              </label>
              <label className="form-control w-full">
                <span className="label-text">Artist or band</span>
                <input
                  required
                  className="input input-bordered w-full"
                  value={form.artist}
                  onChange={(e) => update("artist", e.target.value)}
                />
              </label>
              <label className="form-control w-full">
                <span className="label-text">Venue</span>
                <input
                  required
                  className="input input-bordered w-full"
                  value={form.venue}
                  onChange={(e) => update("venue", e.target.value)}
                />
              </label>
              <div className="grid grid-cols-2 gap-2">
                <label className="form-control w-full">
                  <span className="label-text">City</span>
                  <input
                    required
                    className="input input-bordered w-full"
                    value={form.city}
                    onChange={(e) => update("city", e.target.value)}
                  />
                </label>
                <label className="form-control w-full">
                  <span className="label-text">State</span>
                  <input
                    required
                    className="input input-bordered w-full"
                    value={form.state}
                    onChange={(e) => update("state", e.target.value)}
                    placeholder="e.g. NY"
                  />
                </label>
              </div>
              <label className="form-control w-full">
                <span className="label-text">Concert date</span>
                <input
                  required
                  type="date"
                  className="input input-bordered w-full"
                  value={form.concert_date}
                  onChange={(e) => update("concert_date", e.target.value)}
                />
              </label>
              <label className="form-control w-full">
                <span className="label-text">Distance from home (miles)</span>
                <input
                  type="number"
                  min={0}
                  step="0.1"
                  className="input input-bordered w-full"
                  value={form.distance_from_home}
                  onChange={(e) =>
                    update("distance_from_home", e.target.value)
                  }
                />
              </label>
              <label className="form-control w-full md:col-span-2">
                <span className="label-text">Approx. hours at the event</span>
                <input
                  type="number"
                  min={0}
                  step="0.25"
                  className="input input-bordered w-full max-w-xs"
                  value={form.hours_at_event}
                  onChange={(e) => update("hours_at_event", e.target.value)}
                />
              </label>
            </div>
          </div>
        </section>

        <div className="collapse collapse-arrow app-card md:collapse-open">
          <input type="checkbox" className="md:hidden" defaultChecked />
          <div className="collapse-title section-title md:hidden">
            Costs (tap to expand)
          </div>
          <div className="collapse-content md:collapse-open">
            <div className="card-body gap-4 pt-0 md:pt-6">
              <h2 className="section-title hidden md:block">
                Costs (US dollars)
              </h2>
              <p className="text-sm text-base-content/70">
                Rough numbers are fine — this is for your own picture of spending.
              </p>
              <div className="rounded-xl bg-base-200/80 p-4 border border-base-300/50">
                <p className="text-xs uppercase tracking-wide text-base-content/60">
                  Estimated total
                </p>
                <p className="stat-number text-primary">${total.toFixed(2)}</p>
                <p className="text-xs text-base-content/60 mt-1">
                  Updates as you type below
                </p>
              </div>
              <div className="grid sm:grid-cols-2 gap-4">
                {COST_FIELDS.map(([key, label]) => (
                  <MoneyInput
                    key={key}
                    label={label}
                    value={form[key]}
                    onChange={(v) => update(key, v)}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="collapse collapse-arrow app-card md:collapse-open">
          <input type="checkbox" className="md:hidden" defaultChecked />
          <div className="collapse-title section-title md:hidden">
            Fun rating & notes
          </div>
          <div className="collapse-content md:collapse-open">
            <div className="card-body gap-4 pt-0 md:pt-6">
              <h2 className="section-title hidden md:block">How fun was it?</h2>
              <div className="space-y-3">
                <div className="flex justify-between text-xs text-base-content/70 px-1">
                  <span>1 — Terrible Time</span>
                  <span>10 — Best Time Ever</span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={10}
                  step={1}
                  className="range range-primary range-sm"
                  value={form.fun_rating}
                  onChange={(e) =>
                    update("fun_rating", parseInt(e.target.value, 10))
                  }
                />
                <div className="flex justify-center gap-1" aria-hidden>
                  {Array.from({ length: 10 }, (_, i) => (
                    <span
                      key={i}
                      className={`h-1.5 w-full max-w-6 rounded-full ${
                        i < form.fun_rating ? "bg-primary" : "bg-base-300"
                      }`}
                    />
                  ))}
                </div>
                <p className="text-center font-semibold text-lg tabular-nums">
                  Fun rating: {form.fun_rating}
                </p>
              </div>
              <label className="form-control w-full">
                <span className="label-text">Notes (optional)</span>
                <textarea
                  className="textarea textarea-bordered h-24"
                  value={form.notes}
                  onChange={(e) => update("notes", e.target.value)}
                  placeholder="Who you went with, favorite song, anything you want to remember…"
                />
              </label>
            </div>
          </div>
        </div>

        <div className="hidden md:flex gap-2">
          <LoadingButton type="submit" loading={loading} className="btn-wide">
            {submitLabel}
          </LoadingButton>
          {isEdit && (
            <Link href="/concerts" className="btn btn-ghost">
              Cancel
            </Link>
          )}
        </div>

        <div className="fixed bottom-16 left-0 right-0 z-30 border-t border-base-300 bg-base-100/95 backdrop-blur p-4 md:hidden flex gap-2">
          <LoadingButton type="submit" loading={loading} className="btn-block flex-1">
            {submitLabel}
          </LoadingButton>
          {isEdit && (
            <Link href="/concerts" className="btn btn-ghost shrink-0">
              Cancel
            </Link>
          )}
        </div>
      </form>
    </div>
  );
}
