/** One concert row as returned from Supabase (Postgres `numeric` may arrive as string). */
export type ConcertRow = {
  id: string;
  user_id: string;
  concert_name: string;
  artist: string;
  venue: string;
  city: string;
  state: string;
  concert_date: string;
  distance_from_home: string | number;
  hours_at_event: string | number;
  ticket_cost: string | number;
  ticket_fees: string | number;
  parking_cost: string | number;
  food_drink_cost: string | number;
  merchandise_cost: string | number;
  lodging_cost: string | number;
  travel_cost: string | number;
  other_cost: string | number;
  fun_rating: number;
  notes: string | null;
  created_at: string;
};

/** One row per user per calendar year in `concert_goals`. */
export type ConcertGoalsRow = {
  id: string;
  user_id: string;
  goal_year: number;
  spending_budget: string | number | null;
  max_concerts: number | null;
  created_at: string;
  updated_at: string;
};
