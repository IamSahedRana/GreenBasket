"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { formatUSD } from "@/lib/format";
import type { Product } from "@/types/api";
import { useManagerStore } from "@/components/dashboard/manager-store-context";
import { PageHeader } from "@/components/dashboard/page-header";
import { DataTableShell } from "@/components/dashboard/data-table-shell";
import { ConfirmDialog } from "@/components/dashboard/confirm-dialog";
import { EmptyState } from "@/components/dashboard/empty-state";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";

type Status = "all" | "available" | "low" | "out";
const statusLabels: Record<Status, string> = { all: "All", available: "Available", low: "Low stock", out: "Out of stock" };

function StockBadge({ stock }: { stock: number }) {
  if (stock <= 0) return <Badge variant="destructive">Out of stock</Badge>;
  if (stock <= 5) return <Badge className="bg-amber-100 text-amber-800 hover:bg-amber-100">Low ({stock})</Badge>;
  return <Badge className="bg-emerald-100 text-emerald-800 hover:bg-emerald-100">In stock ({stock})</Badge>;
}

export default function ManagerProductsPage() {
  useEffect(() => { document.title = "My store | GreenBasket"; }, []);
  const { store } = useManagerStore();
  const qc = useQueryClient();
  const [q, setQ] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<Status>("all");
  const [page, setPage] = useState(1);
  const limit = 10;

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ["manager-products", { q: search, status, page, limit }],
    queryFn: () => api<Product[]>("/manager/products", { query: { q: search || undefined, status, page, limit } }),
  });

  const del = useMutation({
    mutationFn: (id: string) => api(`/manager/products/${id}`, { method: "DELETE" }),
    onSuccess: async () => {
      toast.success("Product deleted.");
      await qc.invalidateQueries({ queryKey: ["manager-products"] });
      await qc.invalidateQueries({ queryKey: ["stats", "manager"] });
    },
  });

  const products = data?.data ?? [];
  const meta = data?.meta;

  return (
    <div className="space-y-6">
      <PageHeader title="My Store" description="Manage products in your store." action={<Button nativeButton={false} render={<Link href="/manager/products/new" />}><Plus className="size-4" />Add product</Button>} />
      {store ? (
        <div className="flex items-center gap-4 rounded-xl border bg-card p-4">
          {store.logo ? <Image src={store.logo} alt={store.name} width={56} height={56} className="size-14 rounded-lg object-cover border" /> : <div className="size-14 rounded-lg bg-muted" />}
          <div>
            <p className="font-semibold text-foreground">{store.name}</p>
            <p className="text-sm text-muted-foreground">{store.address}</p>
          </div>
        </div>
      ) : null}
      <DataTableShell
        title="Products"
        toolbar={
          <>
            <form onSubmit={(e) => { e.preventDefault(); setPage(1); setSearch(q.trim()); }} className="flex gap-2">
              <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search products..." className="w-56" />
              <Button type="submit" variant="outline">Search</Button>
            </form>
            <Select value={status} onValueChange={(v) => { setStatus((v as Status) ?? "all"); setPage(1); }}>
              <SelectTrigger className="w-40"><SelectValue /></SelectTrigger>
              <SelectContent>
                {(Object.keys(statusLabels) as Status[]).map((s) => <SelectItem key={s} value={s}>{statusLabels[s]}</SelectItem>)}
              </SelectContent>
            </Select>
          </>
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
          <EmptyState title="Could not load products" hint="Check your connection and try again." action={<Button variant="outline" onClick={() => void refetch()}>Try again</Button>} />
        ) : products.length === 0 ? (
          <EmptyState title="No products found" hint="Add your first product to start selling." action={<Button nativeButton={false} render={<Link href="/manager/products/new" />}>Add product</Button>} />
        ) : (
          <Table>
            <TableHeader><TableRow>
              <TableHead>Image</TableHead><TableHead>Name</TableHead><TableHead>Category</TableHead><TableHead>Unit</TableHead>
              <TableHead>Price</TableHead><TableHead>Discount</TableHead><TableHead>Stock</TableHead><TableHead className="text-right">Actions</TableHead>
            </TableRow></TableHeader>
            <TableBody>
              {products.map((p) => (
                <TableRow key={p._id}>
                  <TableCell>{p.image ? <Image src={p.image} alt={p.name} width={40} height={40} className="size-10 rounded object-cover border" /> : <div className="size-10 rounded bg-muted" />}</TableCell>
                  <TableCell className="font-medium">{p.name}</TableCell>
                  <TableCell>{p.category?.name ?? "-"}</TableCell>
                  <TableCell>{p.unit}</TableCell>
                  <TableCell>{formatUSD(p.price)}</TableCell>
                  <TableCell>{p.discountPrice ? formatUSD(p.discountPrice) : "-"}</TableCell>
                  <TableCell><StockBadge stock={p.stock} /></TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1">
                      <Button nativeButton={false} variant="ghost" size="sm" render={<Link href={`/manager/products/${p._id}/edit`} />}><Pencil className="size-4" />Edit</Button>
                      <ConfirmDialog title="Delete product?" description={`"${p.name}" will be removed from your store.`} confirmLabel="Delete" onConfirm={async () => { await del.mutateAsync(p._id); }}>
                        <Trash2 className="size-4" />Delete
                      </ConfirmDialog>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </DataTableShell>
    </div>
  );
}
