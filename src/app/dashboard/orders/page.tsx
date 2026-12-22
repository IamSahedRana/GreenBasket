"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/dashboard/page-header";
import { EmptyState } from "@/components/dashboard/empty-state";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { api } from "@/lib/api";
import { formatDate, formatUSD } from "@/lib/format";
import { orderStatusLabel, paymentStatusLabel, ORDER_STATUS_TONE, PAYMENT_STATUS_TONE } from "@/lib/status";
import type { ApiMeta, Order } from "@/types/api";

const STATUS_TABS = [
  ["all", "All"],
  ["pending", "Pending"],
  ["confirmed", "Confirmed"],
  ["processing", "Processing"],
  ["out_for_delivery", "Out for delivery"],
  ["delivered", "Delivered"],
  ["cancelled", "Cancelled"],
] as const;

export default function OrdersPage() {
  useEffect(() => { document.title = "My orders | GreenBasket"; }, []);
  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(1);
  const qc = useQueryClient();
  const query = useQuery({
    queryKey: ["orders", { page, status }],
    queryFn: () => api<Order[]>("/orders/me", { query: { page, limit: 10, status: status === "all" ? undefined : status } }),
  });

  const cancelMut = useMutation({
    mutationFn: (id: string) => api<Order>(`/orders/${id}/cancel`, { method: "PATCH" }),
    onSuccess: () => { void qc.invalidateQueries({ queryKey: ["orders"] }); toast.success("Order cancelled."); },
    onError: (e) => toast.error(e instanceof Error ? e.message : "Could not cancel order."),
  });

  const orders = query.data?.data ?? [];
  const meta = (query.data?.meta ?? { page: 1, totalPages: 1, total: 0, limit: 10 }) as ApiMeta;

  return (
    <div className="space-y-6">
      <PageHeader title="My Orders" description="Track and manage your orders." />
      <Tabs value={status} onValueChange={(v) => { setStatus(String(v)); setPage(1); }}>
        <TabsList className="flex-wrap h-auto">
          {STATUS_TABS.map(([value, label]) => <TabsTrigger key={value} value={value}>{label}</TabsTrigger>)}
        </TabsList>
      </Tabs>

      {query.isLoading ? (
        <div className="space-y-2">{[1,2,3].map((i) => <Skeleton key={i} className="h-12 w-full" />)}</div>
      ) : query.isError ? (
        <EmptyState title="Could not load orders" hint="Check your connection and try again." action={<Button variant="outline" onClick={() => query.refetch()}>Try again</Button>} />
      ) : orders.length === 0 ? (
        <EmptyState title="No orders found" hint="Your orders will appear here once you place one." action={<Button nativeButton={false} render={<Link href="/shop" />}>Shop now</Button>} />
      ) : (
        <div className="overflow-x-auto rounded-xl border bg-card">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Order No</TableHead>
                <TableHead>Store</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Total</TableHead>
                <TableHead>Payment</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {orders.map((o) => {
                const cancellable = o.orderStatus === "pending" || o.orderStatus === "confirmed";
                return (
                  <TableRow key={o._id}>
                    <TableCell className="font-medium">{o.orderNumber}</TableCell>
                    <TableCell>{o.store.name}</TableCell>
                    <TableCell>{formatDate(o.createdAt)}</TableCell>
                    <TableCell>{formatUSD(o.total)}</TableCell>
                    <TableCell><Badge variant={PAYMENT_STATUS_TONE[o.paymentStatus] ?? "outline"}>{paymentStatusLabel(o.paymentStatus)}</Badge></TableCell>
                    <TableCell><Badge variant={ORDER_STATUS_TONE[o.orderStatus] ?? "secondary"}>{orderStatusLabel(o.orderStatus)}</Badge></TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button size="sm" variant="outline" nativeButton={false} render={<Link href={`/dashboard/orders/${o._id}`} />}>View</Button>
                        {cancellable ? (
                          <AlertDialog>
                            <AlertDialogTrigger render={<Button size="sm" variant="destructive" disabled={cancelMut.isPending} />}>
                              {cancelMut.isPending ? <Loader2 className="size-4 animate-spin" /> : "Cancel"}
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>Cancel order?</AlertDialogTitle>
                                <AlertDialogDescription>This will cancel order {o.orderNumber}. This action cannot be undone.</AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Keep order</AlertDialogCancel>
                                <AlertDialogAction onClick={() => cancelMut.mutate(o._id)}>Cancel order</AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        ) : null}
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      )}

      {meta.totalPages > 1 && (
        <div className="flex items-center justify-between gap-3">
          <p className="text-sm text-muted-foreground">Page {meta.page} of {meta.totalPages}</p>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" disabled={meta.page <= 1} onClick={() => setPage((p) => p - 1)}>Previous</Button>
            <Button variant="outline" size="sm" disabled={meta.page >= meta.totalPages} onClick={() => setPage((p) => p + 1)}>Next</Button>
          </div>
        </div>
      )}
    </div>
  );
}

