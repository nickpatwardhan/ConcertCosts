"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, ListMusic, PlusCircle, Target } from "lucide-react";

const links = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/concerts/new", label: "Add", icon: PlusCircle },
  { href: "/concerts", label: "Concerts", icon: ListMusic },
  { href: "/goals", label: "Goals", icon: Target },
] as const;

function isConcertsListActive(pathname: string) {
  return (
    pathname === "/concerts" ||
    pathname.startsWith("/concerts/compare") ||
    /^\/concerts\/[^/]+\/edit$/.test(pathname)
  );
}

export function AppNavDesktop() {
  const pathname = usePathname();

  return (
    <nav className="hidden md:flex tabs tabs-boxed bg-base-200/80 p-1">
      {links.map(({ href, label }) => {
        const active =
          href === "/concerts"
            ? isConcertsListActive(pathname)
            : href === "/goals"
              ? pathname.startsWith("/goals")
              : pathname.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            className={`tab tab-sm md:tab-md ${active ? "tab-active" : ""}`}
          >
            {label}
          </Link>
        );
      })}
    </nav>
  );
}

export function AppNavMobile() {
  const pathname = usePathname();

  return (
    <nav className="btm-nav md:hidden border-t border-base-300 bg-base-100 z-40">
      {links.map(({ href, label, icon: Icon }) => {
        const active =
          href === "/concerts"
            ? isConcertsListActive(pathname)
            : href === "/goals"
              ? pathname.startsWith("/goals")
              : pathname.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            className={active ? "active text-primary" : ""}
          >
            <Icon className="h-5 w-5" aria-hidden />
            <span className="btm-nav-label text-xs">{label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
