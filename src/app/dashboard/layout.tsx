"use client";

import { RoleGuard } from "@/components/dashboard/role-guard";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return <RoleGuard allow="customer">{children}</RoleGuard>;
}
