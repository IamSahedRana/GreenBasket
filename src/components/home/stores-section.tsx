import Image from "next/image";
import Link from "next/link";
import { MapPin, Package } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { EmptyState } from "@/components/dashboard/empty-state";
import type { Store } from "@/types/api";

export function StoresSection({ stores }: { stores: Store[] }) {
  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
      <div className="mb-8 max-w-2xl">
        <p className="text-sm font-semibold uppercase tracking-wide text-primary">Our stores</p>
        <h2 className="mt-2 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">Shop from stores you trust</h2>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">Local stores bringing fresh groceries and daily essentials to your door.</p>
      </div>
      {stores.length === 0 ? (
        <EmptyState title="No stores yet" message="Partner stores will show up here soon." />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {stores.map((store) => (
            <Link key={store._id} href={`/shop?store=${store.slug}`} className="group">
              <Card className="h-full transition-colors group-hover:border-primary/40">
                <CardContent className="flex items-start gap-4 p-5">
                  <div className="relative size-14 shrink-0 overflow-hidden rounded-xl bg-muted">
                    <Image src={store.logo} alt={store.name} fill sizes="56px" className="object-cover" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-semibold text-foreground group-hover:text-primary">{store.name}</h3>
                    <p className="mt-1 flex items-start gap-1.5 text-xs text-muted-foreground">
                      <MapPin className="mt-0.5 size-3.5 shrink-0" />
                      <span className="line-clamp-2">{store.address}</span>
                    </p>
                    <p className="mt-2 flex items-center gap-1.5 text-xs text-muted-foreground">
                      <Package className="size-3.5" />
                      {store.productCount} products
                    </p>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}
