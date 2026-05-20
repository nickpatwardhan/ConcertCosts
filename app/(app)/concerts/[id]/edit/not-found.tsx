import Link from "next/link";
import { PageHeader } from "@/components/ui/page-header";

export default function EditConcertNotFound() {
  return (
    <div className="space-y-4">
      <PageHeader
        title="Concert not found"
        subtitle="This show may have been deleted, or the link is wrong."
      />
      <Link href="/concerts" className="btn btn-primary">
        Back to My concerts
      </Link>
    </div>
  );
}
