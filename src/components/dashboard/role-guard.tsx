"use client";

import { Suspense, useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useCurrentUser } from "@/hooks/use-current-user";
import { roleHome, type Role } from "@/lib/roles";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { Skeleton } from "@/components/ui/skeleton";

function FullPageSkeleton() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-6">
      <div className="w-full max-w-md space-y-3">
        <Skeleton className="h-8 w-40" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-2/3" />
      </div>
    </div>
  );
}

function RoleGuardInner({ allow, children }: { allow: Role; children: React.ReactNode }) {
  const { user, isPending } = useCurrentUser();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (isPending) return;
    if (!user) {
      router.replace(`/login?redirect=${encodeURIComponent(pathname)}`);
      return;
    }
    const role = (user.role as Role | undefined) ?? "customer";
    if (role !== allow) {
      router.replace(roleHome(role));
    }
  }, [isPending, user, allow, pathname, router]);

  if (isPending) return <FullPageSkeleton />;
  if (!user) return <FullPageSkeleton />;

  const role = (user.role as Role | undefined) ?? "customer";
  if (role !== allow) return <FullPageSkeleton />;

  return <DashboardShell role={allow} user={user}>{children}</DashboardShell>;
}

export function RoleGuard({ allow, children }: { allow: Role; children: React.ReactNode }) {
  return (
    <Suspense fallback={<FullPageSkeleton />}>
      <RoleGuardInner allow={allow}>{children}</RoleGuardInner>
    </Suspense>
  );
}
