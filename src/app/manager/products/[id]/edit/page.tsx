"use client";

import { useEffect, use } from "react";
import { useQuery } from "@tanstack/react-query";
import { PageHeader } from "@/components/dashboard/page-header";
import { ProductForm } from "@/components/product/product-form";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";
import type { Product } from "@/types/api";

export default function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  useEffect(() => { document.title = "Edit product | GreenBasket"; }, []);
  const { id } = use(params);
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ["manager-product", id],
    queryFn: () => api<Product>(`/manager/products/${id}`),
  });

  return (
    <div className="space-y-6">
      <PageHeader title="Edit product" description="Update product details." />
      {isLoading ? (
        <div className="max-w-3xl space-y-3"><Skeleton className="h-10 w-full" /><Skeleton className="h-10 w-full" /><Skeleton className="h-24 w-full" /><Skeleton className="h-10 w-40" /></div>
      ) : error || !data?.data ? (
        <div className="rounded-xl border border-dashed p-8 text-center">
          <p className="text-sm text-muted-foreground">Could not load product.</p>
          <Button variant="link" onClick={() => void refetch()}>Try again</Button>
        </div>
      ) : (
        <ProductForm mode="edit" productId={id} initial={data.data} />
      )}
    </div>
  );
}
