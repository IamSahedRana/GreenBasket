"use client";

import { RoleGuard } from "@/components/dashboard/role-guard";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <RoleGuard allow="admin">{children}</RoleGuard>;
}
