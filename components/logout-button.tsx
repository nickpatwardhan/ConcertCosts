"use client";

import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import { useState } from "react";

export function LogoutButton() {
  const router = useRouter();
  const supabase = createClient();
  const [loading, setLoading] = useState(false);

  async function handleLogout() {
    setLoading(true);
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
    setLoading(false);
  }

  return (
    <button
      type="button"
      className="btn btn-outline btn-sm"
      onClick={handleLogout}
      disabled={loading}
    >
      {loading && <span className="loading loading-spinner loading-xs" />}
      {loading ? "Signing out…" : "Log out"}
    </button>
  );
}
