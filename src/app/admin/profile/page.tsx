import { PageHeader } from "@/components/dashboard/page-header";
import { EmptyState } from "@/components/dashboard/empty-state";

export default function Page() {
  return (
    <div className="space-y-6">
      <PageHeader title="Profile" description="Manage your personal information." />
      <EmptyState />
    </div>
  );
}
