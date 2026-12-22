"use client";
import { useEffect } from "react";

import { useQuery } from "@tanstack/react-query";
import { PageHeader } from "@/components/dashboard/page-header";
import { ProfileForm } from "@/components/dashboard/profile-form";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";

type Profile = { name?: string | null; email?: string | null; image?: string | null; phone?: string | null; address?: string | null };

export default function CustomerProfilePage() {
  useEffect(() => { document.title = "Profile | GreenBasket"; }, []);
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ["profile", "me"],
    queryFn: () => api<Profile>("/profile/me"),
  });

  return (
    <div className="space-y-6">
      <PageHeader title="Profile" description="Manage your personal information." />
      {isLoading ? (
        <div className="max-w-2xl space-y-3"><Skeleton className="h-10 w-full" /><Skeleton className="h-10 w-full" /><Skeleton className="h-24 w-full" /></div>
      ) : error ? (
        <div className="rounded-xl border border-dashed p-8 text-center">
          <p className="text-sm text-muted-foreground">Could not load profile.</p>
          <Button variant="link" onClick={() => void refetch()}>Try again</Button>
        </div>
      ) : (
        <ProfileForm initial={data?.data} />
      )}
    </div>
  );
}
