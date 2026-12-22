"use client";

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { api, ApiError } from "@/lib/api";
import type { Order } from "@/types/api";
import { formatUSD } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const ALLOWED: Record<string, string[]> = {
  pending: ["confirmed", "cancelled"],
  confirmed: ["processing", "cancelled"],
  processing: ["ready", "cancelled"],
  ready: ["out_for_delivery", "cancelled"],
  out_for_delivery: ["delivered"],
};

const labels: Record<string, string> = {
  pending: "Pending", confirmed: "Confirmed", processing: "Processing", ready: "Ready",
  out_for_delivery: "Out for delivery", delivered: "Delivered", cancelled: "Cancelled",
};

export function statusLabel(s: string) { return labels[s] ?? s; }

export function StatusBadge({ status }: { status: string }) {
  const tone = status === "delivered" ? "bg-emerald-100 text-emerald-800" : status === "cancelled" ? "bg-rose-100 text-rose-800" : status === "pending" ? "bg-amber-100 text-amber-800" : "bg-sky-100 text-sky-800";
  return <Badge className={`${tone} hover:${tone.split(" ")[0]}`}>{statusLabel(status)}</Badge>;
}

export function PaymentBadge({ status }: { status: string }) {
  return status === "paid" ? <Badge className="bg-emerald-100 text-emerald-800">Paid</Badge> : <Badge variant="secondary">Unpaid</Badge>;
}

export function ManagerOrderActions({ order }: { order: Order }) {
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [confirmCancel, setConfirmCancel] = useState(false);
  const next = ALLOWED[order.orderStatus] ?? [];

  const mut = useMutation({
    mutationFn: (status: string) => api(`/manager/orders/${order._id}/status`, { method: "PATCH", body: { status } }),
    onSuccess: async () => {
      toast.success("Order status updated.");
      await qc.invalidateQueries({ queryKey: ["manager-orders"] });
      await qc.invalidateQueries({ queryKey: ["stats", "manager"] });
    },
    onError: (err) => toast.error(err instanceof ApiError ? err.message : "Could not update status."),
  });

  return (
    <div className="flex items-center justify-end gap-2">
      {next.length > 0 ? (
        <Select value="" onValueChange={(v) => { if (v === "cancelled") setConfirmCancel(true); else if (v) mut.mutate(v); }}>
          <SelectTrigger className="w-40"><SelectValue placeholder="Update status" /></SelectTrigger>
          <SelectContent>
            {next.map((s) => <SelectItem key={s} value={s}>{statusLabel(s)}</SelectItem>)}
          </SelectContent>
        </Select>
      ) : null}
      <Button variant="outline" size="sm" onClick={() => setOpen(true)}>Details</Button>

      <AlertDialog open={confirmCancel} onOpenChange={setConfirmCancel}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Cancel this order?</AlertDialogTitle>
            <AlertDialogDescription>Order {order.orderNumber} will be cancelled. Stock will be restored if needed.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={mut.isPending}>Back</AlertDialogCancel>
            <AlertDialogAction variant="destructive" disabled={mut.isPending} onClick={async () => { try { await mut.mutateAsync("cancelled"); setConfirmCancel(false); } catch { /* toast shown in onError */ } }}>
              {mut.isPending ? "Cancelling..." : "Cancel order"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>Order {order.orderNumber}</DialogTitle>
            <DialogDescription>{new Date(order.createdAt).toLocaleString()}</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 sm:grid-cols-2 text-sm">
            <div><p className="font-medium text-foreground">Customer</p><p className="text-muted-foreground">{order.delivery.name}</p><p className="text-muted-foreground">{order.delivery.phone}</p><p className="text-muted-foreground">{order.delivery.address}</p></div>
            <div><p className="font-medium text-foreground">Payment</p><p className="text-muted-foreground">{order.paymentMethod.toUpperCase()} · {order.paymentStatus}</p><p className="text-muted-foreground">Total: {formatUSD(order.total)}</p><p className="text-muted-foreground">Status: {statusLabel(order.orderStatus)}</p></div>
          </div>
          <div className="space-y-2">
            <p className="text-sm font-medium text-foreground">Items</p>
            <div className="rounded-md border divide-y">
              {order.items.map((it, idx) => (
                <div key={String(it.productId) + idx} className="flex items-center justify-between gap-3 px-3 py-2 text-sm">
                  <span className="text-foreground">{it.name} <span className="text-muted-foreground">x{it.quantity}</span></span>
                  <span className="text-muted-foreground">{formatUSD(it.lineTotal ?? it.price * it.quantity)}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="space-y-2">
            <p className="text-sm font-medium text-foreground">Timeline</p>
            <div className="space-y-1">
              {order.statusHistory.map((h, i) => (
                <div key={i} className="flex items-center justify-between text-xs text-muted-foreground">
                  <span>{statusLabel(h.status)}{h.note ? ` - ${h.note}` : ""}</span>
                  <span>{new Date(h.at).toLocaleString()}</span>
                </div>
              ))}
            </div>
          </div>
          <DialogFooter showCloseButton />
        </DialogContent>
      </Dialog>
    </div>
  );
}
