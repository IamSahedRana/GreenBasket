import Image from "next/image";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { discountLabel, formatUSD } from "@/lib/format";
import type { Product } from "@/types/api";

export function OffersSection({ products }: { products: Product[] }) {
  if (products.length === 0) return null;

  return (
    <section className="bg-accent/40">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <div className="mb-8 max-w-2xl">
          <p className="text-sm font-semibold uppercase tracking-wide text-primary">Special offers</p>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">Save on everyday favorites</h2>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">Good deals on fresh picks, ready when you are.</p>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          {products.map((p) => (
            <Card key={p._id} className="flex flex-col overflow-hidden py-0 sm:flex-row">
              <div className="relative aspect-[4/3] w-full bg-muted sm:w-2/5">
                <Image src={p.image} alt={p.name} fill sizes="(max-width: 768px) 100vw, 25vw" className="object-cover" />
              </div>
              <div className="flex flex-1 flex-col justify-center p-5">
                <Badge className="w-fit">{discountLabel(p.discountPercent)}</Badge>
                <h3 className="mt-3 text-lg font-semibold text-foreground">{p.name}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{p.store.name} · Per {p.unit}</p>
                <div className="mt-3 flex items-baseline gap-2">
                  <span className="text-xl font-bold text-primary">{formatUSD(p.effectivePrice)}</span>
                  {p.discountPrice != null && (
                    <span className="text-sm text-muted-foreground line-through">{formatUSD(p.price)}</span>
                  )}
                </div>
                <div className="mt-4">
                  <Button nativeButton={false} render={<Link href={`/products/${p._id}`} />}>Shop now</Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
