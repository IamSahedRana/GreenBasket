"use client";

import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { PageHeader } from "@/components/dashboard/page-header";
import { DataTableShell } from "@/components/dashboard/data-table-shell";
import { EmptyState } from "@/components/dashboard/empty-state";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { api, ApiError } from "@/lib/api";
import type { ApiMeta } from "@/types/api";
import { formatDate } from "@/lib/format";

type Manager = { _id: string; name: string; email: string; isActive: boolean; storeName: string | null; createdAt?: string };

export default function AdminManagersPage() {
  useEffect(() => { document.title = "Managers | GreenBasket"; }, []);
  const qc = useQueryClient();
  const [q, setQ] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pending, setPending] = useState<Manager | null>(null);

  const query = useQuery({
    queryKey: ["admin-managers", { q: search, page }],
    queryFn: () => api<Manager[]>("/admin/managers", { query: { q: search || undefined, page, limit: 10 } }),
  });

  const mutation = useMutation({
    mutationFn: (payload: { id: string; isActive: boolean }) =>
      api(`/admin/managers/${payload.id}/status`, { method: "PATCH", body: { isActive: payload.isActive } }),
    onMutate: async (payload) => {
      await qc.cancelQueries({ queryKey: ["admin-managers"] });
      const prev = qc.getQueriesData<{ data: Manager[]; meta?: ApiMeta }>({ queryKey: ["admin-managers"] });
      qc.setQueriesData<{ data: Manager[]; meta?: ApiMeta }>({ queryKey: ["admin-managers"] }, (old) =>
        old ? { ...old, data: old.data.map((m) => (m._id === payload.id ? { ...m, isActive: payload.isActive } : m)) } : old,
      );
      return { prev };
    },
    onError: (err, _payload, ctx) => {
      ctx?.prev.forEach(([key, val]) => qc.setQueryData(key, val));
      toast.error(err instanceof ApiError ? err.message : "Could not update status.");
    },
    onSuccess: (_d, payload) => toast.success(payload.isActive ? "Manager activated." : "Manager deactivated."),
    onSettled: () => void qc.invalidateQueries({ queryKey: ["admin-managers"] }),
  });

  const managers = query.data?.data ?? [];
  const meta = query.data?.meta;

  return (
    <div className="space-y-6">
      <PageHeader title="Managers" description="Manage store managers and access." />
      <DataTableShell
        title="All managers"
        toolbar={
          <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); setPage(1); setSearch(q.trim()); }}>
            <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name or email" className="w-56" />
            <Button type="submit" variant="outline">Search</Button>
          </form>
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
          <EmptyState title="Could not load managers" hint="Check your connection and try again." action={<Button variant="outline" onClick={() => void query.refetch()}>Try again</Button>} />
        ) : managers.length === 0 ? (
          <EmptyState title="No managers found" hint="Try a different search or wait for a manager to register." />
        ) : (
          <Table>
            <TableHeader><TableRow><TableHead>Name</TableHead><TableHead>Email</TableHead><TableHead>Store</TableHead><TableHead>Status</TableHead><TableHead>Joined</TableHead><TableHead className="text-right">Active</TableHead></TableRow></TableHeader>
            <TableBody>
              {managers.map((m) => (
                <TableRow key={m._id}>
                  <TableCell className="font-medium">{m.name}</TableCell>
                  <TableCell>{m.email}</TableCell>
                  <TableCell>{m.storeName ?? <span className="text-muted-foreground">Unassigned</span>}</TableCell>
                  <TableCell><Badge variant={m.isActive ? "secondary" : "outline"}>{m.isActive ? "Active" : "Inactive"}</Badge></TableCell>
                  <TableCell>{m.createdAt ? formatDate(m.createdAt) : "-"}</TableCell>
                  <TableCell className="text-right">
                    <Switch checked={m.isActive} onCheckedChange={() => setPending(m)} aria-label={`Toggle ${m.name}`} />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </DataTableShell>

      <AlertDialog open={!!pending} onOpenChange={(open) => { if (!open) setPending(null); }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{pending?.isActive ? "Deactivate manager?" : "Activate manager?"}</AlertDialogTitle>
            <AlertDialogDescription>
              {pending?.isActive
                ? `${pending.name} will lose access to manager features.`
                : `${pending?.name} will regain access to manager features.`}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={() => { if (pending) mutation.mutate({ id: pending._id, isActive: !pending.isActive }); setPending(null); }}>
              Confirm
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
