"use client";

import { use, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { Minus, Plus, Truck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { AddToCartButton } from "@/components/product/add-to-cart-button";
import { ProductGrid } from "@/components/product/product-grid";
import { api, ApiError } from "@/lib/api";
import { formatUSD } from "@/lib/format";
import { useCurrentUser } from "@/hooks/use-current-user";
import type { Product } from "@/types/api";

type ProductDetail = Product & { related: Product[] };

function availabilityLabel(stock: number) {
  if (stock <= 0) return "Out of stock";
  if (stock <= 5) return `Only ${stock} left`;
  return "In stock";
}

function DetailSkeleton() {
  return (
    <div className="mx-auto max-w-[1280px] px-4 py-8 md:px-6">
      <Skeleton className="h-4 w-64" />
      <div className="mt-6 grid gap-8 lg:grid-cols-2">
        <Skeleton className="aspect-square w-full rounded-xl" />
        <div className="space-y-4">
          <Skeleton className="h-8 w-3/4" />
          <Skeleton className="h-4 w-1/2" />
          <Skeleton className="h-8 w-40" />
          <Skeleton className="h-20 w-full" />
          <Skeleton className="h-10 w-40" />
        </div>
      </div>
    </div>
  );
}

export default function ProductDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const { user, isPending } = useCurrentUser();
  const [qty, setQty] = useState(1);

  useEffect(() => {
    if (!isPending && !user) {
      router.replace(`/login?redirect=${encodeURIComponent(`/products/${id}`)}`);
    }
  }, [id, isPending, router, user]);

  const query = useQuery({
    queryKey: ["product", id],
    queryFn: () => api<ProductDetail>(`/products/${id}`),
    enabled: !isPending && !!user,
  });

  const product = query.data?.data;

  useEffect(() => {
    if (product?.name) document.title = `${product.name} | GreenBasket`;
  }, [product?.name]);

  if (isPending || (!user && !isPending) || query.isPending) return <DetailSkeleton />;

  if (query.isError) {
    const notFound = query.error instanceof ApiError && query.error.status === 404;
    return (
      <div className="mx-auto max-w-[1280px] px-4 py-16 text-center md:px-6">
        <h1 className="text-2xl font-bold text-foreground">{notFound ? "Product not found" : "Could not load product"}</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {notFound ? "This product may have been removed or is unavailable." : "Check your connection and try again."}
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          {!notFound ? <Button variant="outline" onClick={() => void query.refetch()}>Try again</Button> : null}
          <Button nativeButton={false} render={<Link href="/shop" />}>Back to shop</Button>
        </div>
      </div>
    );
  }

  if (!product) return <DetailSkeleton />;

  const hasDiscount = product.discountPrice != null && product.discountPercent > 0;
  const outOfStock = product.stock <= 0;
  const maxQty = Math.max(1, product.stock);

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-8 pb-28 md:px-6 md:pb-8">
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-sm text-muted-foreground">
        <Link href="/" className="hover:text-primary">Home</Link>
        <span>/</span>
        <Link href="/shop" className="hover:text-primary">Shop</Link>
        <span>/</span>
        <Link href={`/shop?category=${encodeURIComponent(product.category.slug)}`} className="hover:text-primary">
          {product.category.name}
        </Link>
        <span>/</span>
        <span className="text-foreground">{product.name}</span>
      </nav>

      <div className="mt-6 grid gap-8 lg:grid-cols-2 lg:gap-12">
        <div className="relative aspect-square overflow-hidden rounded-xl border border-border bg-muted">
          <Image src={product.image} alt={product.name} fill sizes="(max-width: 1024px) 100vw, 50vw" className="object-cover" priority />
        </div>

        <div className="flex flex-col">
          <p className="text-sm text-muted-foreground">
            <Link href={`/shop?store=${encodeURIComponent(product.store.slug)}`} className="hover:text-primary">
              {product.store.name}
            </Link>
            {" · "}
            <Link href={`/shop?category=${encodeURIComponent(product.category.slug)}`} className="hover:text-primary">
              {product.category.name}
            </Link>
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-foreground">{product.name}</h1>
          <p className="mt-1 text-sm text-muted-foreground">Per {product.unit}</p>

          <div className="mt-4 flex flex-wrap items-center gap-3">
            <span className="text-2xl font-bold text-primary">{formatUSD(product.effectivePrice)}</span>
            {hasDiscount && (
              <>
                <span className="text-base text-muted-foreground line-through">{formatUSD(product.price)}</span>
                <Badge>Save {product.discountPercent}%</Badge>
              </>
            )}
          </div>

          <div className="mt-3">
            {outOfStock ? (
              <Badge variant="destructive">Out of stock</Badge>
            ) : product.stock <= 5 ? (
              <Badge className="bg-warning text-white">Only {product.stock} left</Badge>
            ) : (
              <Badge className="bg-secondary text-secondary-foreground">In stock</Badge>
            )}
          </div>

          <p className="mt-5 text-sm leading-6 text-muted-foreground">{product.description}</p>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <div className="flex items-center rounded-lg border border-border">
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label="Decrease quantity"
                disabled={outOfStock || qty <= 1}
                onClick={() => setQty((q) => Math.max(1, q - 1))}
              >
                <Minus />
              </Button>
              <span className="w-10 text-center text-sm font-medium" aria-live="polite">{qty}</span>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label="Increase quantity"
                disabled={outOfStock || qty >= maxQty}
                onClick={() => setQty((q) => Math.min(maxQty, q + 1))}
              >
                <Plus />
              </Button>
            </div>
            <AddToCartButton productId={product._id} stock={product.stock} quantity={qty} className="w-auto min-w-44" />
          </div>

          <div className="mt-6 rounded-xl border border-border bg-muted/40 p-4">
            <div className="flex items-start gap-3">
              <Truck className="mt-0.5 size-5 text-primary" />
              <div className="space-y-1 text-sm">
                <p className="font-medium text-foreground">Delivery info</p>
                <p className="text-muted-foreground">$3.00 delivery, free over $50.00.</p>
                <p className="text-muted-foreground">Cash on delivery available.</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {product.related.length > 0 && (
        <section className="mt-14">
          <h2 className="text-2xl font-bold tracking-tight text-foreground">More from this category</h2>
          <p className="mt-1 text-sm text-muted-foreground">Similar products you might like.</p>
          <div className="mt-6">
            <ProductGrid products={product.related} />
          </div>
        </section>
      )}

      <div className="fixed inset-x-0 bottom-0 z-30 border-t bg-background/95 p-3 backdrop-blur md:hidden">
        <div className="mx-auto flex max-w-[1280px] items-center gap-3">
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-foreground">{product.name}</p>
            <p className="text-sm font-semibold text-primary">{formatUSD(product.effectivePrice)}</p>
          </div>
          <AddToCartButton productId={product._id} stock={product.stock} quantity={qty} className="w-auto min-w-36" />
        </div>
      </div>
    </div>
  );
}

