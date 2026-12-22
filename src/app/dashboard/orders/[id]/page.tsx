"use client";

import { use, useEffect } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { api } from "@/lib/api";
import { formatDate, formatUSD } from "@/lib/format";
import { orderStatusLabel, paymentStatusLabel, ORDER_STATUS_TONE, PAYMENT_STATUS_TONE } from "@/lib/status";
import type { Order } from "@/types/api";

export default function OrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const search = useSearchParams();
  const placed = search.get("placed") === "1";
  const qc = useQueryClient();
  const query = useQuery({ queryKey: ["order", id], queryFn: () => api<Order>(`/orders/${id}`) });
  const cancelMut = useMutation({
    mutationFn: () => api<Order>(`/orders/${id}/cancel`, { method: "PATCH" }),
    onSuccess: () => { void qc.invalidateQueries({ queryKey: ["order", id] }); void qc.invalidateQueries({ queryKey: ["orders"] }); toast.success("Order cancelled."); },
    onError: (e) => toast.error(e instanceof Error ? e.message : "Could not cancel order."),
  });

  useEffect(() => {
    if (query.data?.data?.orderNumber) document.title = `Order ${query.data.data.orderNumber} | GreenBasket`;
  }, [query.data?.data?.orderNumber]);

  if (query.isLoading) return <div className="space-y-4"><Skeleton className="h-8 w-64" /><Skeleton className="h-48 w-full" /></div>;
  if (query.isError || !query.data?.data) {
    return (
      <div className="space-y-4">
        <h1 className="text-2xl font-semibold text-foreground">Could not load order</h1>
        <p className="text-sm text-muted-foreground">Check your connection and try again.</p>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => void query.refetch()}>Try again</Button>
          <Button nativeButton={false} render={<Link href="/dashboard/orders" />}>Back to orders</Button>
        </div>
      </div>
    );
  }

  const o = query.data.data;
  const cancellable = o.orderStatus === "pending" || o.orderStatus === "confirmed";

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-semibold tracking-tight text-foreground">{o.orderNumber}</h1>
            <Badge variant={ORDER_STATUS_TONE[o.orderStatus] ?? "secondary"}>{orderStatusLabel(o.orderStatus)}</Badge>
          </div>
          <p className="text-sm text-muted-foreground">Placed on {formatDate(o.createdAt)} · {o.store.name}</p>
        </div>
        {cancellable ? (
          <AlertDialog>
            <AlertDialogTrigger render={<Button variant="destructive" disabled={cancelMut.isPending} />}>
              {cancelMut.isPending ? <Loader2 className="size-4 animate-spin" data-icon="inline-start" /> : null}
              Cancel order
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Cancel order?</AlertDialogTitle>
                <AlertDialogDescription>This will cancel {o.orderNumber}. If it was paid, a refund will be marked as needed.</AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Keep order</AlertDialogCancel>
                <AlertDialogAction onClick={() => cancelMut.mutate()}>Cancel order</AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        ) : null}
      </div>

      {placed ? <div className="rounded-xl border border-primary/30 bg-primary/5 px-4 py-3 text-sm text-foreground">Order placed successfully. You can track its status here.</div> : null}

      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <Card>
          <CardHeader><CardTitle>Items</CardTitle></CardHeader>
          <CardContent className="divide-y">
            {o.items.map((item, idx) => (
              <div key={`${item.productId}-${idx}`} className="flex items-center justify-between gap-4 py-3 text-sm">
                <div className="min-w-0">
                  <p className="font-medium text-foreground">{item.name}</p>
                  <p className="text-muted-foreground">{formatUSD(item.price)} × {item.quantity} {item.unit}</p>
                </div>
                <p className="shrink-0 font-medium">{formatUSD(item.lineTotal ?? item.price * item.quantity)}</p>
              </div>
            ))}
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader><CardTitle>Delivery</CardTitle></CardHeader>
            <CardContent className="space-y-1 text-sm">
              <p className="font-medium text-foreground">{o.delivery.name}</p>
              <p className="text-muted-foreground">{o.delivery.phone}</p>
              <p className="text-muted-foreground">{o.delivery.address}</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle>Payment & totals</CardTitle></CardHeader>
            <CardContent className="space-y-2 text-sm">
              <div className="flex justify-between"><span className="text-muted-foreground">Method</span><span>{o.paymentMethod === "cod" ? "Cash on Delivery" : "Stripe"}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Payment</span><Badge variant={PAYMENT_STATUS_TONE[o.paymentStatus] ?? "outline"}>{paymentStatusLabel(o.paymentStatus)}</Badge></div>
              <div className="border-t pt-2 flex justify-between"><span className="text-muted-foreground">Subtotal</span><span>{formatUSD(o.subtotal)}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Savings</span><span className="text-primary">-{formatUSD(o.discount)}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Delivery</span><span>{o.deliveryCharge === 0 ? "Free" : formatUSD(o.deliveryCharge)}</span></div>
              <div className="flex justify-between border-t pt-2 font-semibold"><span>Total</span><span>{formatUSD(o.total)}</span></div>
              {o.refundNeeded ? <p className="text-xs text-destructive">Refund needed for this cancelled paid order.</p> : null}
            </CardContent>
          </Card>
        </div>
      </div>

      <Card>
        <CardHeader><CardTitle>Order timeline</CardTitle></CardHeader>
        <CardContent>
          <ol className="space-y-4">
            {(o.statusHistory ?? []).map((h, idx) => (
              <li key={`${h.status}-${idx}`} className="flex gap-3 text-sm">
                <span className="mt-1 size-2.5 shrink-0 rounded-full bg-primary" />
                <div>
                  <p className="font-medium text-foreground">{orderStatusLabel(h.status)}</p>
                  <p className="text-muted-foreground">{new Date(h.at).toLocaleString()}</p>
                  {h.note ? <p className="text-muted-foreground">{h.note}</p> : null}
                </div>
              </li>
            ))}
          </ol>
        </CardContent>
      </Card>
    </div>
  );
}
