"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useCurrentUser } from "@/hooks/use-current-user";
import { api } from "@/lib/api";

function CancelContent() {
  const search = useSearchParams();
  const orderId = search.get("order") ?? "";
  const { user, isPending } = useCurrentUser();
  const [ready, setReady] = useState(false);
  const called = useRef(false);

  useEffect(() => {
    if (isPending || !user || !orderId) {
      if (!isPending && user && !orderId) setReady(true);
      return;
    }
    if (called.current) return;
    called.current = true;
    api(`/payments/orders/${encodeURIComponent(orderId)}/abandon`, { method: "POST" })
      .catch(() => {})
      .finally(() => setReady(true));
  }, [isPending, user, orderId]);

  const redirect = `/login?redirect=${encodeURIComponent(`/payment/cancel?order=${orderId}`)}`;

  if (isPending) {
    return <div className="mx-auto max-w-lg px-4 py-16"><Skeleton className="h-56 rounded-xl" /></div>;
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16">
        <Card><CardContent className="p-6 space-y-3">
          <p className="text-sm text-muted-foreground">Please log in to view this payment.</p>
          <Button nativeButton={false} render={<Link href={redirect} />}>Log in</Button>
        </CardContent></Card>
      </div>
    );
  }

  if (!ready) {
    return <div className="mx-auto max-w-lg px-4 py-16"><Skeleton className="h-56 rounded-xl" /></div>;
  }

  return (
    <div className="mx-auto max-w-lg px-4 py-16">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><XCircle className="size-5 text-muted-foreground" />Payment cancelled</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Your payment was cancelled. Your basket is still saved and the reserved stock was released.
          </p>
          <div className="flex flex-wrap gap-3">
            <Button nativeButton={false} render={<Link href="/dashboard/cart" />}>Back to cart</Button>
            <Button variant="outline" nativeButton={false} render={<Link href="/dashboard/checkout" />}>Try again</Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default function PaymentCancelPage() {
  useEffect(() => { document.title = "Payment cancelled | GreenBasket"; }, []);
  return <Suspense fallback={<div className="mx-auto max-w-lg px-4 py-16"><Skeleton className="h-56 rounded-xl" /></div>}><CancelContent /></Suspense>;
}
