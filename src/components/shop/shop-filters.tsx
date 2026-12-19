"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import type { Category, Store } from "@/types/api";
import type { ShopParams } from "@/hooks/use-shop-params";

type Props = {
  params: ShopParams;
  categories: Category[];
  stores: Store[];
  setParams: (updates: Record<string, string | boolean | number | null | undefined>, resetPage?: boolean) => void;
  clearAll: () => void;
};

export function ShopFilters({ params, categories, stores, setParams, clearAll }: Props) {
  const [minPrice, setMinPrice] = useState(params.minPrice);
  const [maxPrice, setMaxPrice] = useState(params.maxPrice);
  const [priceError, setPriceError] = useState("");

  useEffect(() => {
    setMinPrice(params.minPrice);
    setMaxPrice(params.maxPrice);
  }, [params.minPrice, params.maxPrice]);

  const applyPrice = () => {
    const min = minPrice === "" ? null : Number(minPrice);
    const max = maxPrice === "" ? null : Number(maxPrice);
    if (min !== null && (!Number.isFinite(min) || min < 0)) {
      setPriceError("Enter a valid min price.");
      return;
    }
    if (max !== null && (!Number.isFinite(max) || max < 0)) {
      setPriceError("Enter a valid max price.");
      return;
    }
    if (min !== null && max !== null && min > max) {
      setPriceError("Min price can't be more than max price.");
      return;
    }
    setPriceError("");
    setParams({ minPrice: minPrice || null, maxPrice: maxPrice || null });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold text-foreground">Filters</h2>
        <Button variant="ghost" size="sm" onClick={clearAll} className="h-auto px-0 text-muted-foreground hover:text-primary">
          Clear all
        </Button>
      </div>

      <div className="space-y-3">
        <p className="text-sm font-medium text-foreground">Category</p>
        <RadioGroup
          value={params.category || "all"}
          onValueChange={(v) => setParams({ category: v === "all" ? null : v })}
          className="gap-2"
        >
          <label className="flex items-center gap-2 text-sm text-foreground">
            <RadioGroupItem value="all" /> All
          </label>
          {categories.map((c) => (
            <label key={c._id} className="flex items-center gap-2 text-sm text-foreground">
              <RadioGroupItem value={c.slug} /> {c.name}
            </label>
          ))}
        </RadioGroup>
      </div>

      <div className="space-y-2">
        <Label className="text-sm font-medium">Store</Label>
        <Select value={params.store || "all"} onValueChange={(v) => setParams({ store: v === "all" ? null : v })}>
          <SelectTrigger className="w-full">
            <SelectValue placeholder="All stores" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All stores</SelectItem>
            {stores.map((s) => (
              <SelectItem key={s._id} value={s.slug}>
                {s.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <p className="text-sm font-medium text-foreground">Price range</p>
        <div className="flex items-center gap-2">
          <Input
            type="number"
            min="0"
            step="0.01"
            inputMode="decimal"
            placeholder="Min"
            value={minPrice}
            onChange={(e) => setMinPrice(e.target.value)}
            aria-label="Min price"
          />
          <span className="text-muted-foreground">-</span>
          <Input
            type="number"
            min="0"
            step="0.01"
            inputMode="decimal"
            placeholder="Max"
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            aria-label="Max price"
          />
        </div>
        {priceError && <p className="text-xs text-destructive">{priceError}</p>}
        <Button type="button" variant="secondary" size="sm" onClick={applyPrice}>
          Apply
        </Button>
      </div>

      <div className="space-y-4 border-t border-border pt-4">
        <label className="flex items-center justify-between gap-3">
          <span className="text-sm text-foreground">In stock only</span>
          <Switch checked={params.inStock} onCheckedChange={(v) => setParams({ inStock: v || null })} />
        </label>
        <label className="flex items-center justify-between gap-3">
          <span className="text-sm text-foreground">On discount</span>
          <Switch checked={params.discount} onCheckedChange={(v) => setParams({ discount: v || null })} />
        </label>
      </div>
    </div>
  );
}
