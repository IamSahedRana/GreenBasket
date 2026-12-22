"use client";

import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { formatUSD } from "@/lib/format";
import type { Order } from "@/types/api";
import { PageHeader } from "@/components/dashboard/page-header";
import { DataTableShell } from "@/components/dashboard/data-table-shell";
import { EmptyState } from "@/components/dashboard/empty-state";
import { ManagerOrderActions, PaymentBadge, StatusBadge, statusLabel } from "@/components/dashboard/manager-order-actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";

const STATUSES = ["all", "pending", "confirmed", "processing", "ready", "out_for_delivery", "delivered", "cancelled"] as const;
type StatusFilter = (typeof STATUSES)[number];

export default function ManagerOrdersPage() {
  useEffect(() => { document.title = "Orders | GreenBasket"; }, []);
  const [status, setStatus] = useState<StatusFilter>("all");
  const [q, setQ] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const limit = 10;

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ["manager-orders", { status, q: search, page, limit }],
    queryFn: () => api<Order[]>("/manager/orders", { query: { status: status === "all" ? undefined : status, q: search || undefined, page, limit } }),
  });

  const orders = data?.data ?? [];
  const meta = data?.meta;

  return (
    <div className="space-y-6">
      <PageHeader title="Orders" description="Manage orders for your store." />
      <div className="flex flex-wrap gap-2">
        {STATUSES.map((s) => (
          <Button key={s} size="sm" variant={status === s ? "default" : "outline"} onClick={() => { setStatus(s); setPage(1); }}>
            {s === "all" ? "All" : statusLabel(s)}
          </Button>
        ))}
      </div>
      <DataTableShell
        title="Orders"
        toolbar={
          <form onSubmit={(e) => { e.preventDefault(); setPage(1); setSearch(q.trim()); }} className="flex gap-2">
            <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search order number..." className="w-56" />
            <Button type="submit" variant="outline">Search</Button>
          </form>
        }
        pagination={meta && meta.totalPages > 1 ? (
          <div className="flex items-center justify-between gap-2 text-sm">
            <span className="text-muted-foreground">Page {meta.page} of {meta.totalPages} ({meta.total} items)</span>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>Previous</Button>
              <Button variant="outline" size="sm" disabled={page >= meta.totalPages} onClick={() => setPage((p) => p + 1)}>Next</Button>
            </div>
          </div>
        ) : undefined}
      >
        {isLoading ? (
          <div className="space-y-2">{Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-12 w-full" />)}</div>
        ) : error ? (
          <EmptyState title="Could not load orders" hint="Check your connection and try again." action={<Button variant="outline" onClick={() => void refetch()}>Try again</Button>} />
        ) : orders.length === 0 ? (
          <EmptyState title="No orders found" hint="Orders from your store will appear here." />
        ) : (
          <Table>
            <TableHeader><TableRow>
              <TableHead>Order no</TableHead><TableHead>Customer</TableHead><TableHead>Date</TableHead><TableHead>Total</TableHead><TableHead>Payment</TableHead><TableHead>Status</TableHead><TableHead className="text-right">Action</TableHead>
            </TableRow></TableHeader>
            <TableBody>
              {orders.map((o) => (
                <TableRow key={o._id}>
                  <TableCell className="font-medium">{o.orderNumber}</TableCell>
                  <TableCell>{o.delivery?.name ?? o.customer?.name ?? "-"}</TableCell>
                  <TableCell>{new Date(o.createdAt).toLocaleDateString()}</TableCell>
                  <TableCell>{formatUSD(o.total)}</TableCell>
                  <TableCell><PaymentBadge status={o.paymentStatus} /></TableCell>
                  <TableCell><StatusBadge status={o.orderStatus} /></TableCell>
                  <TableCell className="text-right"><ManagerOrderActions order={o} /></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </DataTableShell>
    </div>
  );
}
