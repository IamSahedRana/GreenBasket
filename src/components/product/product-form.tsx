"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { api, ApiError } from "@/lib/api";
import type { Category, Product } from "@/types/api";
import { useManagerStore } from "@/components/dashboard/manager-store-context";
import { ImageUpload } from "@/components/dashboard/image-upload";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";

const units = ["kg", "g", "litre", "ml", "pc", "dozen", "pack"] as const;

const schema = z.object({
  name: z.string().trim().min(2, "Name is required.").max(120),
  description: z.string().trim().min(10, "Description is too short.").max(2000),
  categoryId: z.string().min(1, "Select a category."),
  image: z.string().url("Upload or provide an image URL."),
  unit: z.enum(units, { message: "Select a unit." }),
  price: z.coerce.number().positive("Price must be greater than 0."),
  discountPrice: z.preprocess((v) => (v === "" || v === null || v === undefined || (typeof v === "number" && Number.isNaN(v)) ? undefined : v), z.coerce.number().positive("Discount price must be greater than 0.").optional()),
  stock: z.coerce.number().int().min(0, "Stock cannot be negative."),
}).superRefine((v, ctx) => {
  if (v.discountPrice !== undefined && v.discountPrice >= v.price) {
    ctx.addIssue({ code: "custom", path: ["discountPrice"], message: "Discount price must be lower than price." });
  }
});

type FormValues = z.input<typeof schema>;
type Parsed = z.output<typeof schema>;

function FieldError({ message }: { message?: string }) {
  return message ? <p className="text-xs text-destructive">{message}</p> : null;
}

export function ProductForm({ mode, productId, initial }: { mode: "create" | "edit"; productId?: string; initial?: Product | null }) {
  const router = useRouter();
  const qc = useQueryClient();
  const { store } = useManagerStore();
  const cats = useQuery({ queryKey: ["categories"], queryFn: () => api<Category[]>("/categories") });
  const form = useForm<FormValues, unknown, Parsed>({ resolver: zodResolver(schema), defaultValues: { name: "", description: "", categoryId: "", image: "", unit: "pc", price: "" as unknown as number, discountPrice: "" as unknown as number, stock: 0 } });

  useEffect(() => {
    if (!initial) return;
    form.reset({
      name: initial.name,
      description: initial.description,
      categoryId: initial.category._id,
      image: initial.image,
      unit: initial.unit as (typeof units)[number],
      price: initial.price,
      discountPrice: initial.discountPrice ?? ("" as unknown as number),
      stock: initial.stock,
    });
  }, [form, initial]);

  const mutation = useMutation({
    mutationFn: async (values: Parsed) => {
      const body = {
        name: values.name, description: values.description, categoryId: values.categoryId, image: values.image,
        unit: values.unit, price: values.price,
        discountPrice: values.discountPrice ?? null,
        stock: values.stock,
      };
      if (mode === "edit" && productId) return api(`/manager/products/${productId}`, { method: "PATCH", body });
      return api("/manager/products", { method: "POST", body });
    },
    onSuccess: async () => {
      toast.success(mode === "edit" ? "Product updated." : "Product created.");
      await qc.invalidateQueries({ queryKey: ["manager-products"] });
      await qc.invalidateQueries({ queryKey: ["stats", "manager"] });
      router.push("/manager/products");
    },
    onError: (err) => toast.error(err instanceof ApiError ? err.message : "Could not save product."),
  });

  const { errors, isSubmitting } = form.formState;
  const busy = isSubmitting || mutation.isPending;

  return (
    <Card className="max-w-3xl">
      <CardHeader><CardTitle>{mode === "edit" ? "Edit product" : "New product"}</CardTitle></CardHeader>
      <CardContent>
        <form className="space-y-4" onSubmit={form.handleSubmit((v) => mutation.mutate(v))}>
          <div className="space-y-2">
            <Label>Store</Label>
            <Input value={store?.name ?? "Loading..."} readOnly disabled />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="p-name">Name</Label>
              <Input id="p-name" {...form.register("name")} />
              <FieldError message={errors.name?.message} />
            </div>
            <div className="space-y-2">
              <Label>Category</Label>
              {cats.isLoading ? <Skeleton className="h-9 w-full" /> : cats.error ? (
                <div className="space-y-2">
                  <p className="text-xs text-destructive">Could not load categories.</p>
                  <Button type="button" variant="outline" size="sm" onClick={() => void cats.refetch()}>Retry</Button>
                </div>
              ) : (
                <Select value={form.watch("categoryId")} onValueChange={(v) => form.setValue("categoryId", v ?? "", { shouldValidate: true })}>
                  <SelectTrigger className="w-full"><SelectValue placeholder="Select a category" /></SelectTrigger>
                  <SelectContent>{(cats.data?.data ?? []).map((c) => <SelectItem key={c._id} value={c._id}>{c.name}</SelectItem>)}</SelectContent>
                </Select>
              )}
              <FieldError message={errors.categoryId?.message} />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="p-desc">Description</Label>
            <Textarea id="p-desc" rows={4} {...form.register("description")} />
            <FieldError message={errors.description?.message} />
          </div>
          <ImageUpload label="Product image" value={form.watch("image")} onChange={(url) => form.setValue("image", url, { shouldValidate: true })} />
          <FieldError message={errors.image?.message} />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="space-y-2">
              <Label>Unit</Label>
              <Select value={form.watch("unit")} onValueChange={(v) => form.setValue("unit", (v as Parsed["unit"]) ?? "pc", { shouldValidate: true })}>
                <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
                <SelectContent>{units.map((u) => <SelectItem key={u} value={u}>{u}</SelectItem>)}</SelectContent>
              </Select>
              <FieldError message={errors.unit?.message} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="p-price">Price ($)</Label>
              <Input id="p-price" type="number" step="0.01" min="0" {...form.register("price", { valueAsNumber: true })} />
              <FieldError message={errors.price?.message} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="p-disc">Discount price ($)</Label>
              <Input id="p-disc" type="number" step="0.01" min="0" {...form.register("discountPrice", { setValueAs: (v) => v === "" || v === null || v === undefined ? undefined : Number(v) })} />
              <FieldError message={errors.discountPrice?.message} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="p-stock">Stock</Label>
              <Input id="p-stock" type="number" min="0" step="1" {...form.register("stock", { valueAsNumber: true })} />
              <FieldError message={errors.stock?.message} />
            </div>
          </div>
          <Button type="submit" disabled={busy}>{busy ? <Loader2 className="size-4 animate-spin" /> : null}{mode === "edit" ? "Save changes" : "Create product"}</Button>
        </form>
      </CardContent>
    </Card>
  );
}


