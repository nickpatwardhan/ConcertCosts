"use client";

import { concertOptionLabel } from "@/lib/compare-metrics";
import type { ConcertRow } from "@/lib/types";
import { useRouter } from "next/navigation";
import { useState } from "react";

type CompareConcertsPickerProps = {
  concerts: ConcertRow[];
  initialA?: string;
  initialB?: string;
};

export function CompareConcertsPicker({
  concerts,
  initialA = "",
  initialB = "",
}: CompareConcertsPickerProps) {
  const router = useRouter();
  const [a, setA] = useState(initialA);
  const [b, setB] = useState(initialB);
  const [error, setError] = useState<string | null>(null);

  function handleCompare(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!a || !b) {
      setError("Pick two concerts to compare.");
      return;
    }
    if (a === b) {
      setError("Choose two different concerts.");
      return;
    }

    router.push(`/concerts/compare?a=${encodeURIComponent(a)}&b=${encodeURIComponent(b)}`);
  }

  return (
    <form onSubmit={handleCompare} className="app-card">
      <div className="card-body gap-4">
        <p className="text-sm text-base-content/70">
          Pick any two shows from your list. We&apos;ll line up costs, fun, and
          value side by side.
        </p>
        <div className="grid sm:grid-cols-2 gap-4">
          <label className="form-control w-full">
            <span className="label-text font-medium">First concert</span>
            <select
              className="select select-bordered w-full"
              value={a}
              onChange={(e) => setA(e.target.value)}
            >
              <option value="">Select a concert…</option>
              {concerts.map((c) => (
                <option key={c.id} value={c.id}>
                  {concertOptionLabel(c)}
                </option>
              ))}
            </select>
          </label>
          <label className="form-control w-full">
            <span className="label-text font-medium">Second concert</span>
            <select
              className="select select-bordered w-full"
              value={b}
              onChange={(e) => setB(e.target.value)}
            >
              <option value="">Select a concert…</option>
              {concerts.map((c) => (
                <option key={c.id} value={c.id}>
                  {concertOptionLabel(c)}
                </option>
              ))}
            </select>
          </label>
        </div>
        {error && (
          <p className="text-sm text-error" role="alert">
            {error}
          </p>
        )}
        <button type="submit" className="btn btn-primary w-full sm:w-auto">
          Compare
        </button>
      </div>
    </form>
  );
}
