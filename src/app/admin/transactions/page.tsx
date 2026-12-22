"use client";

import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { PageHeader } from "@/components/dashboard/page-header";
import { DataTableShell } from "@/components/dashboard/data-table-shell";
import { EmptyState } from "@/components/dashboard/empty-state";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { api } from "@/lib/api";
import { formatDate, formatUSD } from "@/lib/format";
import type { Transaction } from "@/types/api";

const STATUS_OPTIONS = [
  { value: "all", label: "All statuses" },
  { value: "pending", label: "Pending" },
  { value: "success", label: "Success" },
  { value: "failed", label: "Failed" },
  { value: "cancelled", label: "Cancelled" },
  { value: "expired", label: "Expired" },
] as const;

function statusVariant(status: string): "secondary" | "destructive" | "outline" | "default" {
  if (status === "success") return "secondary";
  if (status === "failed") return "destructive";
  if (status === "pending") return "default";
  return "outline";
}

export default function AdminTransactionsPage() {
  useEffect(() => { document.title = "Transactions | GreenBasket"; }, []);
  const [q, setQ] = useState("");
  const [debouncedQ, setDebouncedQ] = useState("");
  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(1);

  useEffect(() => {
    const t = setTimeout(() => { setDebouncedQ(q.trim()); setPage(1); }, 350);
    return () => clearTimeout(t);
  }, [q]);

  const query = useQuery({
    queryKey: ["admin-transactions", { q: debouncedQ, status, page }],
    queryFn: () =>
      api<Transaction[]>("/admin/transactions", {
        query: { q: debouncedQ || undefined, status: status === "all" ? undefined : status, page, limit: 10 },
      }),
  });

  const items = query.data?.data ?? [];
  const meta = query.data?.meta;
  const hasFilters = q.trim() !== "" || status !== "all";

  return (
    <div className="space-y-6">
      <PageHeader title="Transactions" description="Review payment transactions." />
      <DataTableShell
        title="All transactions"
        toolbar={
          <div className="flex flex-wrap gap-2">
            <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search transaction, order, customer" className="w-64" />
            <Select value={status} onValueChange={(v) => { setStatus(v ?? "all"); setPage(1); }}>
              <SelectTrigger className="w-44"><SelectValue placeholder="Status" /></SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  {STATUS_OPTIONS.map((o) => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}
                </SelectGroup>
              </SelectContent>
            </Select>
            {hasFilters ? <Button variant="ghost" onClick={() => { setQ(""); setStatus("all"); setPage(1); }}>Clear</Button> : null}
          </div>
        }
        pagination={
          meta && meta.totalPages > 1 ? (
            <div className="flex items-center justify-between gap-2 text-sm">
              <span className="text-muted-foreground">Page {meta.page} of {meta.totalPages}</span>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>Previous</Button>
                <Button variant="outline" size="sm" disabled={page >= meta.totalPages} onClick={() => setPage((p) => p + 1)}>Next</Button>
              </div>
            </div>
          ) : null
        }
      >
        {query.isLoading ? (
          <div className="space-y-2">{Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-10 w-full" />)}</div>
        ) : query.error ? (
          <EmptyState title="Could not load transactions" hint="Check your connection and try again." action={<Button variant="outline" onClick={() => void query.refetch()}>Try again</Button>} />
        ) : items.length === 0 ? (
          <EmptyState title="No transactions found" hint={hasFilters ? "Try clearing filters or searching differently." : "Transactions will appear after orders are placed."} />
        ) : (
          <Table>
            <TableHeader><TableRow><TableHead>Transaction ID</TableHead><TableHead>Order</TableHead><TableHead>Customer</TableHead><TableHead>Amount</TableHead><TableHead>Method</TableHead><TableHead>Status</TableHead><TableHead>Date</TableHead></TableRow></TableHeader>
            <TableBody>
              {items.map((t) => (
                <TableRow key={t._id}>
                  <TableCell className="max-w-48 truncate font-mono text-xs">{t.tranId}</TableCell>
                  <TableCell>{t.orderNumber}</TableCell>
                  <TableCell>
                    <div className="max-w-48">
                      <p className="truncate font-medium">{t.customerName}</p>
                      <p className="truncate text-xs text-muted-foreground">{t.customerEmail}</p>
                    </div>
                  </TableCell>
                  <TableCell>{formatUSD(t.amount)}</TableCell>
                  <TableCell className="uppercase">{t.method}</TableCell>
                  <TableCell><Badge variant={statusVariant(t.status)}>{t.status}</Badge></TableCell>
                  <TableCell>{formatDate(t.createdAt)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </DataTableShell>
    </div>
  );
}
