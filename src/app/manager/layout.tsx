"use client";

import { RoleGuard } from "@/components/dashboard/role-guard";

export default function ManagerLayout({ children }: { children: React.ReactNode }) {
  return <RoleGuard allow="manager">{children}</RoleGuard>;
}
