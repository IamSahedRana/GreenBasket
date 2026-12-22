"use client";

import { useEffect, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useCurrentUser } from "@/hooks/use-current-user";

function FailContent() {
  const search = useSearchParams();
  const orderId = search.get("order") ?? "";
  const { user, isPending } = useCurrentUser();
  const redirect = `/login?redirect=${encodeURIComponent(`/payment/fail?order=${orderId}`)}`;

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

  return (
    <div className="mx-auto max-w-lg px-4 py-16">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-destructive"><AlertCircle className="size-5" />Payment failed</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Your payment did not go through. No money was taken. You can try again or use a different card.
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

export default function PaymentFailPage() {
  useEffect(() => { document.title = "Payment failed | GreenBasket"; }, []);
  return <Suspense fallback={<div className="mx-auto max-w-lg px-4 py-16"><Skeleton className="h-56 rounded-xl" /></div>}><FailContent /></Suspense>;
}
