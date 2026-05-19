import { LogoutButton } from "@/components/logout-button";
import { ThemeSelector } from "@/components/theme-selector";
import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import { redirect } from "next/navigation";

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  return (
    <div className="flex flex-col min-h-full bg-base-200">
      <header className="navbar bg-base-100 shadow-sm border-b border-base-300 flex-wrap gap-2 py-2 px-4">
        <div className="flex-1 min-w-[12rem]">
          <Link href="/dashboard" className="btn btn-ghost text-lg font-bold">
            Concert Cost Tracker
          </Link>
          <p className="text-xs opacity-70 pl-2 max-w-md hidden md:block">
            Track what you spent, how long you stayed, and how much fun you
            had — all in one place.
          </p>
        </div>
        <div className="flex-none flex flex-wrap items-center gap-2 justify-end">
          <span className="text-xs md:text-sm opacity-80 max-w-[12rem] truncate">
            {user.email}
          </span>
          <ThemeSelector className="max-w-[9rem] hidden sm:block" />
          <LogoutButton />
        </div>
      </header>

      <div className="border-b border-base-300 bg-base-100 px-4 py-2 flex flex-wrap items-center gap-2 justify-between">
        <nav className="join flex-wrap">
          <Link href="/dashboard" className="btn btn-sm join-item">
            Dashboard
          </Link>
          <Link href="/concerts/new" className="btn btn-sm join-item">
            Add Concert
          </Link>
          <Link href="/concerts" className="btn btn-sm join-item">
            My Concerts
          </Link>
        </nav>
        <div className="sm:hidden w-full max-w-xs">
          <ThemeSelector />
        </div>
      </div>

      <main className="flex-1 w-full max-w-6xl mx-auto p-4 md:p-6">
        {children}
      </main>
    </div>
  );
}
