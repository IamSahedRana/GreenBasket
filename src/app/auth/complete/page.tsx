"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Loader2 } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { api } from "@/lib/api";
import { roleHome, safeRedirect, type Role } from "@/lib/roles";

type SessionUser = { role?: string };

const ROLES: Role[] = ["customer", "manager", "admin"];

function pickRole(value: string | null): Role | null {
  if (!value) return null;
  return ROLES.includes(value as Role) ? (value as Role) : null;
}

function CompleteAuth() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const ran = useRef(false);
  const [message, setMessage] = useState("Finishing sign-in...");

  useEffect(() => {
    if (ran.current) return;
    ran.current = true;

    const finish = async () => {
      let session = await authClient.getSession();
      let user = (session.data?.user ?? null) as SessionUser | null;
      if (!user) {
        await new Promise((r) => setTimeout(r, 400));
        session = await authClient.getSession();
        user = (session.data?.user ?? null) as SessionUser | null;
      }
      if (!user) {
        router.replace("/login");
        return;
      }

      const fromQuery = pickRole(searchParams.get("role"));
      const fromStore = pickRole(localStorage.getItem("pending-oauth-role"));
      const wanted = fromQuery === "customer" || fromQuery === "manager" ? fromQuery : fromStore;
      localStorage.removeItem("pending-oauth-role");

      const currentRole = pickRole(user.role ?? null) ?? "customer";
      const next = safeRedirect(searchParams.get("next"));

      let finalRole: Role = currentRole;
      // Only promote a default customer account to manager during first Google sign-up.
      if (wanted === "manager" && currentRole === "customer") {
        try {
          const res = await api<{ role?: Role }>("/profile", {
            method: "PATCH",
            body: JSON.stringify({ role: wanted }),
          });
          finalRole = pickRole(res.data?.role ?? null) ?? wanted;
        } catch {
          finalRole = currentRole;
        }
      }
      router.replace(next ?? roleHome(finalRole));
      router.refresh();
    };

    void finish().catch(() => {
      setMessage("Could not finish sign-in. Please try again.");
    });
  }, [router, searchParams]);

  return (
    <main className="flex min-h-[calc(100vh-8rem)] items-center justify-center px-4 py-10">
      <div className="flex items-center gap-3 text-muted-foreground">
        <Loader2 className="size-5 animate-spin" aria-hidden="true" />
        <p className="text-sm">{message}</p>
      </div>
    </main>
  );
}

export default function AuthCompletePage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-[calc(100vh-8rem)] items-center justify-center px-4 py-10">
          <div className="flex items-center gap-3 text-muted-foreground">
            <Loader2 className="size-5 animate-spin" aria-hidden="true" />
            <p className="text-sm">Finishing sign-in...</p>
          </div>
        </main>
      }
    >
      <CompleteAuth />
    </Suspense>
  );
}
