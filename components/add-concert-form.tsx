"use client";

import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";

function emptyForm() {
  return {
    concert_name: "",
    artist: "",
    venue: "",
    city: "",
    state: "",
    concert_date: "",
    distance_from_home: "",
    hours_at_event: "",
    ticket_cost: "",
    ticket_fees: "",
    parking_cost: "",
    food_drink_cost: "",
    merchandise_cost: "",
    lodging_cost: "",
    travel_cost: "",
    other_cost: "",
    fun_rating: 7,
    notes: "",
  };
}

type FormState = ReturnType<typeof emptyForm>;

export function AddConcertForm() {
  const router = useRouter();
  const supabase = createClient();
  const [form, setForm] = useState<FormState>(() => emptyForm());
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const total = useMemo(() => {
    const nums = [
      form.ticket_cost,
      form.ticket_fees,
      form.parking_cost,
      form.food_drink_cost,
      form.merchandise_cost,
      form.lodging_cost,
      form.travel_cost,
      form.other_cost,
    ].map((v) => (v === "" ? 0 : parseFloat(v) || 0));
    return nums.reduce((a, b) => a + b, 0);
  }, [form]);

  function update<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setLoading(true);
    try {
      const row = {
        concert_name: form.concert_name.trim(),
        artist: form.artist.trim(),
        venue: form.venue.trim(),
        city: form.city.trim(),
        state: form.state.trim(),
        concert_date: form.concert_date,
        distance_from_home: form.distance_from_home === "" ? 0 : parseFloat(form.distance_from_home) || 0,
        hours_at_event: form.hours_at_event === "" ? 0 : parseFloat(form.hours_at_event) || 0,
        ticket_cost: form.ticket_cost === "" ? 0 : parseFloat(form.ticket_cost) || 0,
        ticket_fees: form.ticket_fees === "" ? 0 : parseFloat(form.ticket_fees) || 0,
        parking_cost: form.parking_cost === "" ? 0 : parseFloat(form.parking_cost) || 0,
        food_drink_cost: form.food_drink_cost === "" ? 0 : parseFloat(form.food_drink_cost) || 0,
        merchandise_cost: form.merchandise_cost === "" ? 0 : parseFloat(form.merchandise_cost) || 0,
        lodging_cost: form.lodging_cost === "" ? 0 : parseFloat(form.lodging_cost) || 0,
        travel_cost: form.travel_cost === "" ? 0 : parseFloat(form.travel_cost) || 0,
        other_cost: form.other_cost === "" ? 0 : parseFloat(form.other_cost) || 0,
        fun_rating: form.fun_rating,
        notes: form.notes.trim() === "" ? null : form.notes.trim(),
      };

      const { error: insertError } = await supabase.from("concerts").insert(row);
      if (insertError) {
        setError(insertError.message);
        return;
      }
      setSuccess("Saved! Your concert is on the list.");
      setForm(emptyForm());
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Add a concert</h1>
        <p className="opacity-70 mt-1">
          Fill in what you remember — you can always add another show later.
        </p>
      </div>

      {success && (
        <div role="status" className="alert alert-success">
          <span>{success}</span>
        </div>
      )}
      {error && (
        <div role="alert" className="alert alert-error">
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <section className="card bg-base-100 shadow border border-base-300">
          <div className="card-body gap-4">
            <h2 className="card-title text-lg">Concert details</h2>
            <p className="text-sm opacity-70">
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
                  onChange={(e) => update("distance_from_home", e.target.value)}
                />
              </label>
              <label className="form-control w-full">
                <span className="label-text">Approx. hours at the event</span>
                <input
                  type="number"
                  min={0}
                  step="0.25"
                  className="input input-bordered w-full"
                  value={form.hours_at_event}
                  onChange={(e) => update("hours_at_event", e.target.value)}
                />
              </label>
            </div>
          </div>
        </section>

        <section className="card bg-base-100 shadow border border-base-300">
          <div className="card-body gap-4">
            <h2 className="card-title text-lg">Costs (US dollars)</h2>
            <p className="text-sm opacity-70">
              Rough numbers are fine — this is for your own picture of spending.
            </p>
            <div className="stats stats-vertical sm:stats-horizontal shadow bg-base-200 w-full">
              <div className="stat place-items-center sm:place-items-start">
                <div className="stat-title">Estimated total</div>
                <div className="stat-value text-primary text-2xl">
                  ${total.toFixed(2)}
                </div>
                <div className="stat-desc">Updates as you type below</div>
              </div>
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              {(
                [
                  ["ticket_cost", "Ticket cost"],
                  ["ticket_fees", "Ticket fees"],
                  ["parking_cost", "Parking"],
                  ["food_drink_cost", "Food & drink"],
                  ["merchandise_cost", "Merchandise"],
                  ["lodging_cost", "Hotel / lodging"],
                  ["travel_cost", "Travel / gas"],
                  ["other_cost", "Other"],
                ] as const
              ).map(([key, label]) => (
                <label key={key} className="form-control w-full">
                  <span className="label-text">{label}</span>
                  <input
                    type="number"
                    min={0}
                    step="0.01"
                    className="input input-bordered w-full"
                    value={form[key]}
                    onChange={(e) => update(key, e.target.value)}
                  />
                </label>
              ))}
            </div>
          </div>
        </section>

        <section className="card bg-base-100 shadow border border-base-300">
          <div className="card-body gap-4">
            <h2 className="card-title text-lg">How fun was it?</h2>
            <div className="space-y-2">
              <div className="flex justify-between text-xs opacity-70 px-1">
                <span>1 — Terrible Time</span>
                <span>10 — Best Time Ever</span>
              </div>
              <input
                type="range"
                min={1}
                max={10}
                step={1}
                className="range range-primary"
                value={form.fun_rating}
                onChange={(e) =>
                  update("fun_rating", parseInt(e.target.value, 10))
                }
              />
              <div className="text-center font-semibold text-lg">
                Fun rating: {form.fun_rating}
              </div>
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
        </section>

        <button type="submit" className="btn btn-primary btn-wide" disabled={loading}>
          {loading ? "Saving…" : "Save concert"}
        </button>
      </form>
    </div>
  );
}
