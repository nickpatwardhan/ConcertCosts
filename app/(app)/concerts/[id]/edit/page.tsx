import { ConcertForm } from "@/components/concert-form";
import { createClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";

type EditConcertPageProps = {
  params: Promise<{ id: string }>;
};

export default async function EditConcertPage({ params }: EditConcertPageProps) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: concert, error } = await supabase
    .from("concerts")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error || !concert) {
    notFound();
  }

  return <ConcertForm mode="edit" concert={concert} />;
}
