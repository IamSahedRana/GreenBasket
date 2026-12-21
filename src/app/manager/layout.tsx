"use client";

import { useQuery } from "@tanstack/react-query";
import { LayoutDashboard, Package, PlusCircle, Store, UserCircle } from "lucide-react";
import { usePathname } from "next/navigation";
import { RoleGuard } from "@/components/dashboard/role-guard";
import { ManagerStoreContext } from "@/components/dashboard/manager-store-context";
import { api, ApiError } from "@/lib/api";
import type { Store as StoreType } from "@/types/api";
import { Skeleton } from "@/components/ui/skeleton";

const allItems = [
  { href: "/manager", label: "Overview", icon: LayoutDashboard },
  { href: "/manager/products", label: "My Store", icon: Store },
  { href: "/manager/products/new", label: "Add Product", icon: PlusCircle },
  { href: "/manager/orders", label: "Orders", icon: Package },
  { href: "/manager/profile", label: "Profile", icon: UserCircle },
];
const noStoreItems = [
  { href: "/manager", label: "Overview", icon: LayoutDashboard },
  { href: "/manager/profile", label: "Profile", icon: UserCircle },
];

export default function ManagerLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { data, isLoading, error } = useQuery({
    queryKey: ["manager-store"],
    queryFn: () => api<StoreType>("/manager/store"),
    retry: false,
  });

  const noStore = error instanceof ApiError && error.status === 403;
  const hasStore = !!data?.data && !noStore;
  const items = hasStore ? allItems : noStore ? noStoreItems : allItems;
  const allowPath = pathname === "/manager" || pathname === "/manager/profile";
  const blocked = noStore && !allowPath;

  return (
    <ManagerStoreContext.Provider value={{ store: data?.data ?? null, hasStore, loading: isLoading, noStore }}>
      <RoleGuard allow="manager" items={items}>
        {isLoading ? (
          <div className="space-y-3">
            <Skeleton className="h-8 w-48" />
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-24 w-full" />
          </div>
        ) : blocked ? (
          <div className="flex min-h-[50vh] items-center justify-center rounded-xl border border-dashed bg-card p-8 text-center">
            <div>
              <h2 className="text-lg font-semibold text-foreground">Waiting for store assignment</h2>
              <p className="mt-2 text-sm text-muted-foreground">An admin will assign your store soon.</p>
            </div>
          </div>
        ) : (
          children
        )}
      </RoleGuard>
    </ManagerStoreContext.Provider>
  );
}
