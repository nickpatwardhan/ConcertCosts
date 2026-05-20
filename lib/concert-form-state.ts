import type { ConcertRow } from "@/lib/types";
import { toNumber } from "@/lib/concert-math";

export type ConcertFormState = {
  concert_name: string;
  artist: string;
  venue: string;
  city: string;
  state: string;
  concert_date: string;
  distance_from_home: string;
  hours_at_event: string;
  ticket_cost: string;
  ticket_fees: string;
  parking_cost: string;
  food_drink_cost: string;
  merchandise_cost: string;
  lodging_cost: string;
  travel_cost: string;
  other_cost: string;
  fun_rating: number;
  notes: string;
};

export const COST_FIELDS = [
  ["ticket_cost", "Ticket cost"],
  ["ticket_fees", "Ticket fees"],
  ["parking_cost", "Parking"],
  ["food_drink_cost", "Food & drink"],
  ["merchandise_cost", "Merchandise"],
  ["lodging_cost", "Hotel / lodging"],
  ["travel_cost", "Travel / gas"],
  ["other_cost", "Other"],
] as const satisfies ReadonlyArray<
  readonly [keyof Pick<
    ConcertFormState,
    | "ticket_cost"
    | "ticket_fees"
    | "parking_cost"
    | "food_drink_cost"
    | "merchandise_cost"
    | "lodging_cost"
    | "travel_cost"
    | "other_cost"
  >, string]
>;

export function emptyConcertForm(): ConcertFormState {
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

function numToInput(value: string | number): string {
  const n = toNumber(value);
  return n === 0 ? "" : String(n);
}

export function concertToForm(concert: ConcertRow): ConcertFormState {
  return {
    concert_name: concert.concert_name,
    artist: concert.artist,
    venue: concert.venue,
    city: concert.city,
    state: concert.state,
    concert_date: concert.concert_date,
    distance_from_home: numToInput(concert.distance_from_home),
    hours_at_event: numToInput(concert.hours_at_event),
    ticket_cost: numToInput(concert.ticket_cost),
    ticket_fees: numToInput(concert.ticket_fees),
    parking_cost: numToInput(concert.parking_cost),
    food_drink_cost: numToInput(concert.food_drink_cost),
    merchandise_cost: numToInput(concert.merchandise_cost),
    lodging_cost: numToInput(concert.lodging_cost),
    travel_cost: numToInput(concert.travel_cost),
    other_cost: numToInput(concert.other_cost),
    fun_rating: concert.fun_rating,
    notes: concert.notes ?? "",
  };
}

export function formToRow(form: ConcertFormState) {
  return {
    concert_name: form.concert_name.trim(),
    artist: form.artist.trim(),
    venue: form.venue.trim(),
    city: form.city.trim(),
    state: form.state.trim(),
    concert_date: form.concert_date,
    distance_from_home:
      form.distance_from_home === ""
        ? 0
        : parseFloat(form.distance_from_home) || 0,
    hours_at_event:
      form.hours_at_event === "" ? 0 : parseFloat(form.hours_at_event) || 0,
    ticket_cost: form.ticket_cost === "" ? 0 : parseFloat(form.ticket_cost) || 0,
    ticket_fees: form.ticket_fees === "" ? 0 : parseFloat(form.ticket_fees) || 0,
    parking_cost:
      form.parking_cost === "" ? 0 : parseFloat(form.parking_cost) || 0,
    food_drink_cost:
      form.food_drink_cost === "" ? 0 : parseFloat(form.food_drink_cost) || 0,
    merchandise_cost:
      form.merchandise_cost === ""
        ? 0
        : parseFloat(form.merchandise_cost) || 0,
    lodging_cost:
      form.lodging_cost === "" ? 0 : parseFloat(form.lodging_cost) || 0,
    travel_cost:
      form.travel_cost === "" ? 0 : parseFloat(form.travel_cost) || 0,
    other_cost: form.other_cost === "" ? 0 : parseFloat(form.other_cost) || 0,
    fun_rating: form.fun_rating,
    notes: form.notes.trim() === "" ? null : form.notes.trim(),
  };
}

export function formTotal(form: ConcertFormState): number {
  return COST_FIELDS.map(([key]) =>
    form[key] === "" ? 0 : parseFloat(form[key]) || 0,
  ).reduce((a, b) => a + b, 0);
}
