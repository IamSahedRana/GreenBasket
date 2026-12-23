import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/dashboard/empty-state";
import { ProductGrid } from "@/components/product/product-grid";
import type { Product } from "@/types/api";

export function FeaturedSection({ products }: { products: Product[] }) {
  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-2xl">
          <p className="text-sm font-semibold uppercase tracking-wide text-primary">Featured</p>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">Fresh picks for you</h2>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">Popular groceries from local stores, ready to add to your basket.</p>
        </div>
        <Button nativeButton={false} variant="outline" render={<Link href="/shop" />}>
          View all
          <ArrowRight data-icon="inline-end" />
        </Button>
      </div>
      {products.length === 0 ? (
        <EmptyState title="No products yet" message="Fresh products will appear here once stores add them." />
      ) : (
        <ProductGrid products={products} />
      )}
    </section>
  );
}
