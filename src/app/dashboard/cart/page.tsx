"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Minus, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/dashboard/page-header";
import { EmptyState } from "@/components/dashboard/empty-state";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useCart } from "@/hooks/use-cart";
import { formatUSD } from "@/lib/format";
import type { CartItem } from "@/types/api";

function QtyStepper({ item, onChange, busy }: { item: CartItem; onChange: (q: number) => void; busy: boolean }) {
  const [val, setVal] = useState(item.quantity);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => { setVal(item.quantity); }, [item.quantity]);
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);

  const bump = (next: number) => {
    const clamped = Math.max(1, Math.min(item.product.stock, next));
    setVal(clamped);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => onChange(clamped), 350);
  };

  return (
    <div className="flex items-center rounded-lg border border-border">
      <Button type="button" variant="ghost" size="icon" aria-label="Decrease quantity" disabled={busy || val <= 1 || item.unavailable} onClick={() => bump(val - 1)}>
        <Minus />
      </Button>
      <span className="w-8 text-center text-sm font-medium">{val}</span>
      <Button type="button" variant="ghost" size="icon" aria-label="Increase quantity" disabled={busy || item.unavailable || val >= item.product.stock} onClick={() => bump(val + 1)}>
        <Plus />
      </Button>
    </div>
  );
}

export default function CartPage() {
  useEffect(() => { document.title = "Cart | GreenBasket"; }, []);
  const { cartQuery, updateItem, removeItem } = useCart();
  const cart = cartQuery.data?.data;

  if (cartQuery.isLoading) {
    return (
      <div className="space-y-6">
        <PageHeader title="Cart" description="Review items before checkout." />
        <div className="space-y-3">{[1, 2, 3].map((i) => <Skeleton key={i} className="h-24 w-full rounded-xl" />)}</div>
      </div>
    );
  }

  if (cartQuery.isError || !cart) {
    return (
      <div className="space-y-6">
        <PageHeader title="Cart" description="Review items before checkout." />
        <EmptyState title="Could not load cart" hint="Check your connection and try again." action={<Button onClick={() => cartQuery.refetch()}>Try again</Button>} />
      </div>
    );
  }

  if (cart.items.length === 0) {
    return (
      <div className="space-y-6">
        <PageHeader title="Cart" description="Review items before checkout." />
        <EmptyState title="Your cart is empty" hint="Add some fresh items to get started." action={<Button nativeButton={false} render={<Link href="/shop" />}>Shop now</Button>} />
      </div>
    );
  }

  const hasUnavailable = cart.items.some((i) => i.unavailable);
  const remainingCents = cart.subtotal < 50 ? 5000 - Math.round(cart.subtotal * 100) : 0;
  const remaining = remainingCents / 100;

  const onQtyChange = (productId: string, quantity: number) => {
    updateItem.mutate({ productId, quantity }, { onError: (e) => toast.error(e instanceof Error ? e.message : "Could not update cart.") });
  };
  const onRemove = (productId: string, name: string) => {
    removeItem.mutate(productId, {
      onSuccess: () => toast.success(`${name} removed from cart.`),
      onError: (e) => toast.error(e instanceof Error ? e.message : "Could not remove item."),
    });
  };

  return (
    <div className="space-y-6">
      <PageHeader title="Cart" description="Review items before checkout." />
      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <div className="space-y-3">
          {cart.items.map((item) => (
            <div key={item.product._id} className={`flex gap-4 rounded-xl border bg-card p-4 ${item.unavailable ? "opacity-60" : ""}`}>
              <div className="relative size-20 shrink-0 overflow-hidden rounded-lg bg-muted">
                <Image src={item.product.image} alt={item.product.name} fill className="object-cover" sizes="80px" />
              </div>
              <div className="flex min-w-0 flex-1 flex-col gap-2">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate font-medium text-foreground">{item.product.name}</p>
                    <p className="text-xs text-muted-foreground">{item.product.store.name} · Per {item.product.unit}</p>
                    {item.unavailable ? <p className="mt-1 text-xs text-destructive">Unavailable. Please remove this item.</p> : null}
                    {item.note ? <p className="mt-1 text-xs text-muted-foreground">{item.note}</p> : null}
                  </div>
                  <p className="shrink-0 text-sm font-semibold text-foreground">{formatUSD(item.lineTotal)}</p>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm text-muted-foreground">{formatUSD(item.product.effectivePrice)}</p>
                  <div className="flex items-center gap-2">
                    {!item.unavailable ? <QtyStepper item={item} busy={updateItem.isPending} onChange={(q) => onQtyChange(item.product._id, q)} /> : null}
                    <Button type="button" variant="ghost" size="sm" className="text-destructive hover:text-destructive" onClick={() => onRemove(item.product._id, item.product.name)}>
                      <Trash2 className="size-4" data-icon="inline-start" /> Remove
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        <Card className="h-fit">
          <CardHeader><CardTitle>Order summary</CardTitle></CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div className="flex justify-between"><span className="text-muted-foreground">Subtotal</span><span>{formatUSD(cart.subtotal)}</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">Savings</span><span className="text-primary">-{formatUSD(cart.discount)}</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">Delivery</span><span>{cart.deliveryCharge === 0 ? "Free" : formatUSD(cart.deliveryCharge)}</span></div>
            <div className="border-t pt-3 flex justify-between font-semibold text-foreground"><span>Total</span><span>{formatUSD(cart.total)}</span></div>
            {remaining > 0 ? (
              <p className="rounded-md bg-muted px-3 py-2 text-xs text-muted-foreground">Add {formatUSD(remaining)} more for free delivery.</p>
            ) : (
              <p className="rounded-md bg-muted px-3 py-2 text-xs text-primary">You get free delivery!</p>
            )}
            <Button className="w-full" nativeButton={false} disabled={hasUnavailable} render={<Link href="/dashboard/checkout" />}>
              Proceed to Checkout
            </Button>
            {hasUnavailable ? <p className="text-xs text-destructive">Remove unavailable items to continue.</p> : null}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

