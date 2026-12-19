"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useMemo } from "react";

export type ShopParams = {
  q: string;
  category: string;
  store: string;
  minPrice: string;
  maxPrice: string;
  inStock: boolean;
  discount: boolean;
  sort: "newest" | "price_asc" | "price_desc" | "discount";
  page: number;
};

const SORTS = new Set(["newest", "price_asc", "price_desc", "discount"]);

function parseSort(value: string | null): ShopParams["sort"] {
  return value && SORTS.has(value) ? (value as ShopParams["sort"]) : "newest";
}

function parsePage(value: string | null): number {
  const n = Number(value);
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : 1;
}

export function useShopParams() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const params: ShopParams = useMemo(
    () => ({
      q: searchParams.get("q") ?? "",
      category: searchParams.get("category") ?? "",
      store: searchParams.get("store") ?? "",
      minPrice: searchParams.get("minPrice") ?? "",
      maxPrice: searchParams.get("maxPrice") ?? "",
      inStock: searchParams.get("inStock") === "true",
      discount: searchParams.get("discount") === "true",
      sort: parseSort(searchParams.get("sort")),
      page: parsePage(searchParams.get("page")),
    }),
    [searchParams],
  );

  const replace = useCallback(
    (next: URLSearchParams) => {
      const qs = next.toString();
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    },
    [pathname, router],
  );

  const setParams = useCallback(
    (updates: Record<string, string | boolean | number | null | undefined>, resetPage = true) => {
      const next = new URLSearchParams(searchParams.toString());
      for (const [key, value] of Object.entries(updates)) {
        if (value === null || value === undefined || value === "" || value === false) {
          next.delete(key);
        } else {
          next.set(key, String(value));
        }
      }
      if (resetPage && !("page" in updates)) next.delete("page");
      replace(next);
    },
    [replace, searchParams],
  );

  const setPage = useCallback(
    (page: number) => {
      const next = new URLSearchParams(searchParams.toString());
      if (page <= 1) next.delete("page");
      else next.set("page", String(page));
      replace(next);
    },
    [replace, searchParams],
  );

  const clearAll = useCallback(() => {
    router.replace(pathname, { scroll: false });
  }, [pathname, router]);

  return { params, setParams, setPage, clearAll };
}
