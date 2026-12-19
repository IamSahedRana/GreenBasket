import { Suspense } from "react";
import type { Metadata } from "next";
import { ShopPageClient } from "@/components/shop/shop-page-client";
import { ProductGridSkeleton } from "@/components/product/product-grid";

export const metadata: Metadata = {
  title: "Shop | GreenBasket",
  description: "Browse fresh groceries from local stores.",
};

function ShopFallback() {
  return (
    <div className="mx-auto max-w-[1280px] px-4 py-8 md:px-6 md:py-10">
      <div className="mb-6">
        <p className="text-sm font-medium text-primary">Fresh from local stores</p>
        <h1 className="mt-1 text-3xl font-bold tracking-tight text-foreground">Shop groceries</h1>
      </div>
      <ProductGridSkeleton count={10} />
    </div>
  );
}

export default function ShopPage() {
  return (
    <Suspense fallback={<ShopFallback />}>
      <ShopPageClient />
    </Suspense>
  );
}
