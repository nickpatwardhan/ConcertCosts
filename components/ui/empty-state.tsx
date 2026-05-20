import { Music2 } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

type EmptyStateProps = {
  title?: string;
  description?: string;
  actionLabel?: string;
  actionHref?: string;
  icon?: ReactNode;
};

export function EmptyState({
  title = "No concerts yet",
  description = "Add your first concert to unlock your dashboard and charts.",
  actionLabel = "Add your first concert",
  actionHref = "/concerts/new",
  icon,
}: EmptyStateProps) {
  return (
    <div className="app-card shadow-inner">
      <div className="card-body items-center text-center gap-4 py-16 px-6">
        <div
          className="rounded-full bg-primary/10 p-4 text-primary motion-safe:animate-empty-icon"
          aria-hidden
        >
          {icon ?? <Music2 className="h-10 w-10" strokeWidth={1.5} />}
        </div>
        <h2 className="text-xl font-semibold">{title}</h2>
        <p className="max-w-md text-base-content/70 text-sm">{description}</p>
        {actionHref && (
          <Link href={actionHref} className="btn btn-primary">
            {actionLabel}
          </Link>
        )}
      </div>
    </div>
  );
}
