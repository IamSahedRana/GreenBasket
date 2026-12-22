"use client";

import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Loader2, Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/dashboard/page-header";
import { DataTableShell } from "@/components/dashboard/data-table-shell";
import { EmptyState } from "@/components/dashboard/empty-state";
import { ImageUpload } from "@/components/dashboard/image-upload";
import { ConfirmDialog } from "@/components/dashboard/confirm-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { api, ApiError } from "@/lib/api";
import type { ApiMeta, Store } from "@/types/api";

type ManagerOption = { _id: string; name: string; email: string; storeName: string | null };

const schema = z.object({
  name: z.string().trim().min(2, "Name is required"),
  description: z.string().trim().min(10, "Description is required"),
  address: z.string().trim().min(5, "Address is required"),
  logo: z.string().url("Logo must be a valid URL"),
  managerId: z.string().optional(),
  isActive: z.boolean(),
});
type FormValues = z.infer<typeof schema>;

function FieldError({ message }: { message?: string }) {
  return message ? <p className="text-xs text-destructive">{message}</p> : null;
}

export default function AdminStoresPage() {
  useEffect(() => { document.title = "Stores | GreenBasket"; }, []);
  const qc = useQueryClient();
  const [q, setQ] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Store | null>(null);

  const storesQuery = useQuery({
    queryKey: ["admin-stores", { q: search, page }],
    queryFn: () => api<Store[]>("/admin/stores", { query: { q: search || undefined, page, limit: 10 } }),
  });
  const managersQuery = useQuery({
    queryKey: ["admin-managers", "unassigned"],
    queryFn: () => api<ManagerOption[]>("/admin/managers", { query: { page: 1, limit: 50, unassigned: "true" } }),
    enabled: open,
  });

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { name: "", description: "", address: "", logo: "", managerId: "", isActive: true },
  });

  const openCreate = () => {
    setEditing(null);
    form.reset({ name: "", description: "", address: "", logo: "", managerId: "", isActive: true });
    setOpen(true);
  };
  const openEdit = (store: Store) => {
    setEditing(store);
    form.reset({
      name: store.name,
      description: store.description,
      address: store.address,
      logo: store.logo,
      managerId: store.manager?._id ?? "",
      isActive: store.isActive,
    });
    setOpen(true);
  };

  const save = useMutation({
    mutationFn: async (values: FormValues) => {
      const body = { ...values, managerId: values.managerId || null };
      if (editing) return api(`/admin/stores/${editing._id}`, { method: "PATCH", body });
      return api("/admin/stores", { method: "POST", body });
    },
    onSuccess: () => {
      toast.success(editing ? "Store updated." : "Store created.");
      setOpen(false);
      void qc.invalidateQueries({ queryKey: ["admin-stores"] });
      void qc.invalidateQueries({ queryKey: ["admin-managers"] });
    },
    onError: (err) => toast.error(err instanceof ApiError ? err.message : "Could not save store."),
  });

  const remove = useMutation({
    mutationFn: (id: string) => api(`/admin/stores/${id}`, { method: "DELETE" }),
    onSuccess: () => { toast.success("Store deleted."); void qc.invalidateQueries({ queryKey: ["admin-stores"] }); },
    onError: (err) => toast.error(err instanceof ApiError ? err.message : "Could not delete store."),
  });

  const stores = storesQuery.data?.data ?? [];
  const meta = storesQuery.data?.meta;
  const managerOptions = managersQuery.data?.data ?? [];
  const currentManager = editing?.manager;
  const options = currentManager && !managerOptions.some((m) => m._id === currentManager._id)
    ? [{ _id: currentManager._id, name: currentManager.name, email: currentManager.email, storeName: editing.name }, ...managerOptions]
    : managerOptions;

  return (
    <div className="space-y-6">
      <PageHeader title="Stores" description="Create and manage stores." />
      <DataTableShell
        title="All stores"
        toolbar={
          <div className="flex flex-wrap gap-2">
            <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); setPage(1); setSearch(q.trim()); }}>
              <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search stores" className="w-52" />
              <Button type="submit" variant="outline">Search</Button>
            </form>
            <Button onClick={openCreate}><Plus className="size-4" />Add store</Button>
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
        {storesQuery.isLoading ? (
          <div className="space-y-2">{Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-10 w-full" />)}</div>
        ) : storesQuery.error ? (
          <EmptyState title="Could not load stores" hint="Check your connection and try again." action={<Button variant="outline" onClick={() => void storesQuery.refetch()}>Try again</Button>} />
        ) : stores.length === 0 ? (
          <EmptyState title="No stores yet" hint="Create a store and assign a manager." action={<Button onClick={openCreate}>Add store</Button>} />
        ) : (
          <Table>
            <TableHeader><TableRow><TableHead>Logo</TableHead><TableHead>Name</TableHead><TableHead>Address</TableHead><TableHead>Manager</TableHead><TableHead>Products</TableHead><TableHead>Status</TableHead><TableHead className="text-right">Actions</TableHead></TableRow></TableHeader>
            <TableBody>
              {stores.map((s) => (
                <TableRow key={s._id}>
                  <TableCell>{/* eslint-disable-next-line @next/next/no-img-element */}<img src={s.logo} alt={s.name} className="size-10 rounded-md object-cover ring-1 ring-border" /></TableCell>
                  <TableCell className="font-medium">{s.name}</TableCell>
                  <TableCell className="max-w-48 truncate">{s.address}</TableCell>
                  <TableCell>{s.manager?.name ?? <span className="text-muted-foreground">Unassigned</span>}</TableCell>
                  <TableCell>{s.productCount}</TableCell>
                  <TableCell><Badge variant={s.isActive ? "secondary" : "outline"}>{s.isActive ? "Active" : "Inactive"}</Badge></TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1">
                      <Button variant="ghost" size="icon-sm" onClick={() => openEdit(s)} aria-label="Edit"><Pencil className="size-4" /></Button>
                      <ConfirmDialog ariaLabel={`Delete ${s.name}`} title="Delete store?" description={`Delete ${s.name}? This is only possible when the store has no products or orders.`} confirmLabel="Delete" onConfirm={async () => { await remove.mutateAsync(s._id); }}>
                        <span className="inline-flex items-center text-destructive"><Trash2 className="size-4" aria-hidden="true" /></span>
                      </ConfirmDialog>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </DataTableShell>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
          <DialogHeader><DialogTitle>{editing ? "Edit store" : "Create store"}</DialogTitle></DialogHeader>
          <form className="space-y-4" onSubmit={form.handleSubmit((v) => save.mutate(v))}>
            <div className="space-y-2"><Label htmlFor="store-name">Name</Label><Input id="store-name" {...form.register("name")} /><FieldError message={form.formState.errors.name?.message} /></div>
            <div className="space-y-2"><Label htmlFor="store-desc">Description</Label><Textarea id="store-desc" {...form.register("description")} /><FieldError message={form.formState.errors.description?.message} /></div>
            <div className="space-y-2"><Label htmlFor="store-address">Address</Label><Input id="store-address" {...form.register("address")} /><FieldError message={form.formState.errors.address?.message} /></div>
            <ImageUpload label="Logo" value={form.watch("logo")} onChange={(url) => form.setValue("logo", url, { shouldValidate: true })} />
            <FieldError message={form.formState.errors.logo?.message} />
            <div className="space-y-2">
              <Label>Manager</Label>
              <Select value={form.watch("managerId") || "__none__"} onValueChange={(v) => form.setValue("managerId", v === "__none__" ? "" : v ?? "")}>
                <SelectTrigger className="w-full"><SelectValue placeholder="Select a manager" /></SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectItem value="__none__">Unassigned</SelectItem>
                    {options.map((m) => <SelectItem key={m._id} value={m._id}>{m.name} ({m.email})</SelectItem>)}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-center justify-between rounded-lg border p-3">
              <div><Label htmlFor="store-active">Active</Label><p className="text-xs text-muted-foreground">Inactive stores are hidden from public listings.</p></div>
              <Switch id="store-active" checked={form.watch("isActive")} onCheckedChange={(v) => form.setValue("isActive", v)} />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
              <Button type="submit" disabled={save.isPending}>{save.isPending ? <Loader2 className="size-4 animate-spin" /> : null}{editing ? "Save changes" : "Create store"}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
