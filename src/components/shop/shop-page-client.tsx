"use client";

import { useEffect, useRef, useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { SlidersHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { ProductGrid, ProductGridSkeleton } from "@/components/product/product-grid";
import { EmptyState } from "@/components/dashboard/empty-state";
import { api } from "@/lib/api";
import type { Category, Product, Store } from "@/types/api";
import { useShopParams, type ShopParams } from "@/hooks/use-shop-params";
import { ActiveFilters } from "./active-filters";
import { ShopFilters } from "./shop-filters";
import { ShopPagination } from "./shop-pagination";

function toQuery(p: ShopParams) {
  return {
    q: p.q || undefined,
    category: p.category || undefined,
    store: p.store || undefined,
    minPrice: p.minPrice || undefined,
    maxPrice: p.maxPrice || undefined,
    inStock: p.inStock || undefined,
    discount: p.discount || undefined,
    sort: p.sort,
    page: p.page,
    limit: 12,
  };
}

export function ShopPageClient() {
  const { params, setParams, setPage, clearAll } = useShopParams();
  const [search, setSearch] = useState(params.q);
  const [mobileOpen, setMobileOpen] = useState(false);
  const resultsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setSearch(params.q);
  }, [params.q]);

  useEffect(() => {
    const value = search.trim();
    if (value === params.q) return;
    const t = setTimeout(() => setParams({ q: value || null }), 400);
    return () => clearTimeout(t);
  }, [search, params.q, setParams]);

  const productsQuery = useQuery({
    queryKey: ["products", toQuery(params)],
    queryFn: () => api<Product[]>("/products", { query: toQuery(params) }),
    placeholderData: keepPreviousData,
  });

  const categoriesQuery = useQuery({
    queryKey: ["categories"],
    queryFn: () => api<Category[]>("/categories"),
    staleTime: 60_000,
  });
  const storesQuery = useQuery({
    queryKey: ["stores"],
    queryFn: () => api<Store[]>("/stores"),
    staleTime: 60_000,
  });

  const categories = categoriesQuery.data?.data ?? [];
  const stores = storesQuery.data?.data ?? [];
  const products = productsQuery.data?.data ?? [];
  const meta = productsQuery.data?.meta;
  const total = meta?.total ?? 0;
  const totalPages = meta?.totalPages ?? 1;

  const onPageChange = (page: number) => {
    setPage(page);
    resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const filterProps = { params, categories, stores, setParams, clearAll };

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-8 md:px-6 md:py-10">
      <div className="mb-6">
        <p className="text-sm font-medium text-primary">Fresh from local stores</p>
        <h1 className="mt-1 text-3xl font-bold tracking-tight text-foreground">Shop groceries</h1>
      </div>

      <div className="flex gap-8">
        <aside className="hidden w-64 shrink-0 lg:block">
          <div className="sticky top-24 rounded-xl border border-border bg-card p-5">
            <ShopFilters {...filterProps} />
          </div>
        </aside>

        <div className="min-w-0 flex-1" ref={resultsRef}>
          <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center">
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search products..."
              aria-label="Search products"
              className="sm:max-w-xs"
            />
            <div className="flex flex-wrap items-center gap-3 sm:ml-auto">
              <p className="text-sm text-muted-foreground whitespace-nowrap">
                {productsQuery.isPending ? "Loading..." : `${total} ${total === 1 ? "product" : "products"} found`}
              </p>
              <Select value={params.sort} onValueChange={(v) => setParams({ sort: v as ShopParams["sort"] })}>
                <SelectTrigger className="w-full max-w-[190px]" aria-label="Sort products">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="newest">Newest</SelectItem>
                  <SelectItem value="price_asc">Price low to high</SelectItem>
                  <SelectItem value="price_desc">Price high to low</SelectItem>
                  <SelectItem value="discount">Biggest discount</SelectItem>
                </SelectContent>
              </Select>
              <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
                <SheetTrigger render={<Button variant="outline" className="lg:hidden" />}>
                  <SlidersHorizontal data-icon="inline-start" />
                  Filters
                </SheetTrigger>
                <SheetContent side="left" className="overflow-y-auto">
                  <SheetHeader>
                    <SheetTitle>Filters</SheetTitle>
                  </SheetHeader>
                  <div className="p-4 pt-0">
                    <ShopFilters {...filterProps} />
                  </div>
                </SheetContent>
              </Sheet>
            </div>
          </div>

          <div className="mb-4">
            <ActiveFilters params={params} categories={categories} stores={stores} setParams={setParams} />
          </div>

          {productsQuery.isPending ? (
            <ProductGridSkeleton count={10} />
          ) : productsQuery.isError ? (
            <div className="rounded-xl border border-border bg-card px-6 py-12 text-center">
              <p className="text-sm font-medium text-foreground">Could not load products.</p>
              <p className="mt-1 text-sm text-muted-foreground">Check your connection and try again.</p>
              <Button variant="outline" className="mt-4" onClick={() => productsQuery.refetch()}>
                Retry
              </Button>
            </div>
          ) : products.length === 0 ? (
            <EmptyState
              title="No products match your filters"
              message="Try different filters or clear them to see more products."
              action={<Button variant="outline" onClick={clearAll}>Clear filters</Button>}
            />
          ) : (
            <ProductGrid products={products} />
          )}

          {!productsQuery.isError && products.length > 0 && (
            <div className="mt-8">
              <ShopPagination page={params.page} totalPages={totalPages} onPageChange={onPageChange} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
