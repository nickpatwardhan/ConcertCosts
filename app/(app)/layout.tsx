import { AppNavDesktop, AppNavMobile } from "@/components/app-nav";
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
    <div className="flex flex-col min-h-full">
      <header className="navbar bg-base-100 shadow-sm border-b border-base-300 px-4 gap-2">
        <div className="flex-1 min-w-0">
          <Link
            href="/dashboard"
            className="btn btn-ghost px-2 text-lg font-bold normal-case"
          >
            Concert Cost Tracker
          </Link>
          <p className="text-xs text-base-content/60 pl-2 max-w-md hidden lg:block truncate">
            Track spending, time, and fun — all in one place.
          </p>
        </div>
        <div className="flex-none flex items-center gap-2 flex-wrap justify-end">
          <span className="text-xs text-base-content/70 max-w-[10rem] truncate hidden sm:inline">
            {user.email}
          </span>
          <ThemeSelector className="max-w-[8.5rem]" />
          <LogoutButton />
        </div>
      </header>

      <div className="hidden md:block border-b border-base-300 bg-base-100 px-4 py-2">
        <div className="max-w-6xl mx-auto">
          <AppNavDesktop />
        </div>
      </div>

      <main className="flex-1 w-full max-w-6xl mx-auto p-4 md:p-6 pb-24 md:pb-6">
        <div className="page-shell">{children}</div>
      </main>

      <AppNavMobile />
    </div>
  );
}
