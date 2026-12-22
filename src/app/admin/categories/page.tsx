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
import { Skeleton } from "@/components/ui/skeleton";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { api, ApiError } from "@/lib/api";
import type { Category } from "@/types/api";

const schema = z.object({
  name: z.string().trim().min(2, "Name is required"),
  image: z.string().url("Image must be a valid URL"),
});
type FormValues = z.infer<typeof schema>;

function FieldError({ message }: { message?: string }) {
  return message ? <p className="text-xs text-destructive">{message}</p> : null;
}

export default function AdminCategoriesPage() {
  useEffect(() => { document.title = "Categories | GreenBasket"; }, []);
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);

  const query = useQuery({
    queryKey: ["admin-categories"],
    queryFn: () => api<Category[]>("/admin/categories"),
  });

  const form = useForm<FormValues>({ resolver: zodResolver(schema), defaultValues: { name: "", image: "" } });

  const openCreate = () => { setEditing(null); form.reset({ name: "", image: "" }); setOpen(true); };
  const openEdit = (c: Category) => { setEditing(c); form.reset({ name: c.name, image: c.image }); setOpen(true); };

  const save = useMutation({
    mutationFn: (values: FormValues) =>
      editing ? api(`/admin/categories/${editing._id}`, { method: "PATCH", body: values }) : api("/admin/categories", { method: "POST", body: values }),
    onSuccess: () => { toast.success(editing ? "Category updated." : "Category created."); setOpen(false); void qc.invalidateQueries({ queryKey: ["admin-categories"] }); },
    onError: (err) => toast.error(err instanceof ApiError ? err.message : "Could not save category."),
  });

  const remove = useMutation({
    mutationFn: (id: string) => api(`/admin/categories/${id}`, { method: "DELETE" }),
    onSuccess: () => { toast.success("Category deleted."); void qc.invalidateQueries({ queryKey: ["admin-categories"] }); },
    onError: (err) => toast.error(err instanceof ApiError ? err.message : "Could not delete category."),
  });

  const categories = query.data?.data ?? [];

  return (
    <div className="space-y-6">
      <PageHeader title="Categories" description="Manage product categories." />
      <DataTableShell title="All categories" toolbar={<Button onClick={openCreate}><Plus className="size-4" />Add category</Button>}>
        {query.isLoading ? (
          <div className="space-y-2">{Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-10 w-full" />)}</div>
        ) : query.error ? (
          <EmptyState title="Could not load categories" hint="Check your connection and try again." action={<Button variant="outline" onClick={() => void query.refetch()}>Try again</Button>} />
        ) : categories.length === 0 ? (
          <EmptyState title="No categories yet" hint="Create a category to organize products." action={<Button onClick={openCreate}>Add category</Button>} />
        ) : (
          <Table>
            <TableHeader><TableRow><TableHead>Image</TableHead><TableHead>Name</TableHead><TableHead>Products</TableHead><TableHead className="text-right">Actions</TableHead></TableRow></TableHeader>
            <TableBody>
              {categories.map((c) => (
                <TableRow key={c._id}>
                  <TableCell>{/* eslint-disable-next-line @next/next/no-img-element */}<img src={c.image} alt={c.name} className="size-10 rounded-md object-cover ring-1 ring-border" /></TableCell>
                  <TableCell className="font-medium">{c.name}</TableCell>
                  <TableCell>{c.productCount}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1">
                      <Button variant="ghost" size="icon-sm" onClick={() => openEdit(c)} aria-label="Edit"><Pencil className="size-4" /></Button>
                      <ConfirmDialog ariaLabel={`Delete ${c.name}`} title="Delete category?" description={`Delete ${c.name}? Categories with products cannot be deleted.`} confirmLabel="Delete" onConfirm={async () => { await remove.mutateAsync(c._id); }}>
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
        <DialogContent>
          <DialogHeader><DialogTitle>{editing ? "Edit category" : "Create category"}</DialogTitle></DialogHeader>
          <form className="space-y-4" onSubmit={form.handleSubmit((v) => save.mutate(v))}>
            <div className="space-y-2"><Label htmlFor="cat-name">Name</Label><Input id="cat-name" {...form.register("name")} /><FieldError message={form.formState.errors.name?.message} /></div>
            <ImageUpload label="Image" value={form.watch("image")} onChange={(url) => form.setValue("image", url, { shouldValidate: true })} />
            <FieldError message={form.formState.errors.image?.message} />
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
              <Button type="submit" disabled={save.isPending}>{save.isPending ? <Loader2 className="size-4 animate-spin" /> : null}{editing ? "Save changes" : "Create category"}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
