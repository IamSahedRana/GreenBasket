"use client";

import { X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { formatUSD } from "@/lib/format";
import type { Category, Store } from "@/types/api";
import type { ShopParams } from "@/hooks/use-shop-params";

type Props = {
  params: ShopParams;
  categories: Category[];
  stores: Store[];
  setParams: (updates: Record<string, string | boolean | number | null | undefined>, resetPage?: boolean) => void;
};

export function ActiveFilters({ params, categories, stores, setParams }: Props) {
  const chips: { key: string; label: string; onRemove: () => void }[] = [];

  if (params.q) {
    chips.push({ key: "q", label: `Search: ${params.q}`, onRemove: () => setParams({ q: null }) });
  }
  if (params.category) {
    const name = categories.find((c) => c.slug === params.category)?.name ?? params.category;
    chips.push({ key: "category", label: `Category: ${name}`, onRemove: () => setParams({ category: null }) });
  }
  if (params.store) {
    const name = stores.find((s) => s.slug === params.store)?.name ?? params.store;
    chips.push({ key: "store", label: `Store: ${name}`, onRemove: () => setParams({ store: null }) });
  }
  if (params.minPrice || params.maxPrice) {
    const min = params.minPrice ? formatUSD(Number(params.minPrice)) : "$0.00";
    const max = params.maxPrice ? formatUSD(Number(params.maxPrice)) : "any";
    chips.push({
      key: "price",
      label: `Price: ${min} - ${max}`,
      onRemove: () => setParams({ minPrice: null, maxPrice: null }),
    });
  }
  if (params.inStock) {
    chips.push({ key: "inStock", label: "In stock", onRemove: () => setParams({ inStock: null }) });
  }
  if (params.discount) {
    chips.push({ key: "discount", label: "On discount", onRemove: () => setParams({ discount: null }) });
  }

  if (chips.length === 0) return null;

  return (
    <div className="flex flex-wrap gap-2" aria-label="Active filters">
      {chips.map((chip) => (
        <Badge key={chip.key} variant="secondary" className="gap-1 pr-1">
          <span className="max-w-[220px] truncate">{chip.label}</span>
          <button
            type="button"
            onClick={chip.onRemove}
            className="rounded-full p-0.5 hover:bg-foreground/10"
            aria-label={`Remove ${chip.label}`}
          >
            <X className="size-3" />
          </button>
        </Badge>
      ))}
    </div>
  );
}
