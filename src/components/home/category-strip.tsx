import Image from "next/image";
import Link from "next/link";
import type { Category } from "@/types/api";

export function CategoryStrip({ categories }: { categories: Category[] }) {
  if (categories.length === 0) return null;

  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
      <div className="mb-8 max-w-2xl">
        <p className="text-sm font-semibold uppercase tracking-wide text-primary">Browse</p>
        <h2 className="mt-2 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">Shop by category</h2>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">Find what you need, from fresh produce to household essentials.</p>
      </div>
      <div className="flex gap-6 overflow-x-auto pb-2 sm:gap-8">
        {categories.map((c) => (
          <Link key={c._id} href={`/shop?category=${c.slug}`} className="group flex w-24 shrink-0 flex-col items-center text-center sm:w-28">
            <div className="relative size-20 overflow-hidden rounded-full border-2 border-border bg-muted transition-colors group-hover:border-primary sm:size-24">
              <Image src={c.image} alt={c.name} fill sizes="96px" className="object-cover" />
            </div>
            <span className="mt-3 text-sm font-medium text-foreground group-hover:text-primary">{c.name}</span>
            <span className="mt-0.5 text-xs text-muted-foreground">{c.productCount} items</span>
          </Link>
        ))}
      </div>
    </section>
  );
}
