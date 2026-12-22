"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { CheckCircle2, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useCurrentUser } from "@/hooks/use-current-user";
import { api } from "@/lib/api";
import { formatUSD } from "@/lib/format";

type ConfirmResult = {
  status: "paid" | "pending" | "failed";
  order: { _id: string; orderNumber: string; total: number; paymentStatus: string } | null;
};

function SuccessContent() {
  const search = useSearchParams();
  const router = useRouter();
  const qc = useQueryClient();
  const { user, isPending } = useCurrentUser();
  const orderId = search.get("order") ?? "";
  const sessionId = search.get("session_id") ?? "";
  const [state, setState] = useState<"confirming" | "paid" | "missing">("confirming");
  const [order, setOrder] = useState<ConfirmResult["order"]>(null);
  const tries = useRef(0);

  useEffect(() => {
    if (isPending || !user) return;
    if (!sessionId) {
      setState("missing");
      return;
    }
    tries.current = 0;
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const run = async () => {
      if (cancelled) return;
      tries.current += 1;
      try {
        const res = await api<ConfirmResult>(`/payments/confirm?session_id=${encodeURIComponent(sessionId)}`);
        if (cancelled) return;
        if (res.data.status === "paid") {
          setOrder(res.data.order);
          setState("paid");
          await qc.invalidateQueries({ queryKey: ["cart"] });
          await qc.invalidateQueries({ queryKey: ["orders"] });
          return;
        }
        if (res.data.status === "failed") {
          router.replace(`/payment/fail?order=${encodeURIComponent(orderId)}`);
          return;
        }
        if (tries.current >= 5) return;
        timer = setTimeout(run, 2000);
      } catch {
        if (cancelled || tries.current >= 5) return;
        timer = setTimeout(run, 2000);
      }
    };
    run();
    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
    };
  }, [isPending, user, sessionId, orderId, router, qc]);

  const redirect = `/login?redirect=${encodeURIComponent(`/payment/success?order=${orderId}&session_id=${sessionId}`)}`;

  if (isPending) return <div className="mx-auto max-w-lg px-4 py-16"><Skeleton className="h-56 rounded-xl" /></div>;
  if (!user) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16">
        <Card><CardContent className="p-6 space-y-3">
          <p className="text-sm text-muted-foreground">Please log in to confirm your payment.</p>
          <Button nativeButton={false} render={<Link href={redirect} />}>Log in</Button>
        </CardContent></Card>
      </div>
    );
  }
  if (state === "missing") {
    return (
      <div className="mx-auto max-w-lg px-4 py-16">
        <Card><CardContent className="p-6 space-y-3">
          <p className="font-medium">Missing payment session.</p>
          <p className="text-sm text-muted-foreground">We could not find the payment session to confirm.</p>
          <Button nativeButton={false} render={<Link href="/dashboard/orders" />}>Go to orders</Button>
        </CardContent></Card>
      </div>
    );
  }
  if (state === "confirming") {
    return (
      <div className="mx-auto max-w-lg px-4 py-16">
        <Card>
          <CardHeader><CardTitle className="flex items-center gap-2"><Loader2 className="size-5 animate-spin" />Confirming your payment...</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            <Skeleton className="h-4 w-2/3" />
            <Skeleton className="h-4 w-1/2" />
            <p className="text-sm text-muted-foreground">Please wait while we confirm your payment with Stripe.</p>
          </CardContent>
        </Card>
      </div>
    );
  }
  return (
    <div className="mx-auto max-w-lg px-4 py-16">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-primary"><CheckCircle2 className="size-5" />Payment confirmed</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-1 text-sm">
            <p><span className="text-muted-foreground">Order number:</span> <span className="font-medium">{order?.orderNumber ?? "-"}</span></p>
            <p><span className="text-muted-foreground">Total:</span> <span className="font-medium">{formatUSD(order?.total ?? 0)}</span></p>
            <p><span className="text-muted-foreground">Payment status:</span> <span className="font-medium capitalize">{order?.paymentStatus ?? "paid"}</span></p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button nativeButton={false} render={<Link href={order?._id ? `/dashboard/orders/${order._id}` : "/dashboard/orders"} />}>View order</Button>
            <Button variant="outline" nativeButton={false} render={<Link href="/shop" />}>Continue shopping</Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default function PaymentSuccessPage() {
  useEffect(() => { document.title = "Payment confirmed | GreenBasket"; }, []);
  return <Suspense fallback={<div className="mx-auto max-w-lg px-4 py-16"><Skeleton className="h-56 rounded-xl" /></div>}><SuccessContent /></Suspense>;
}
