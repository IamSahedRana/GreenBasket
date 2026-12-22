import Image from "next/image";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { formatUSD } from "@/lib/format";
import type { Product } from "@/types/api";
import { AddToCartButton } from "./add-to-cart-button";

type Props = { product: Product };

export function ProductCard({ product }: Props) {
  const p = product;
  const hasDiscount = p.discountPrice != null && p.discountPercent > 0;

  return (
    <Card className="group flex h-full flex-col overflow-hidden py-0 gap-0">
      <Link href={`/products/${p._id}`} className="relative block aspect-square overflow-hidden bg-muted">
        <Image
          src={p.image}
          alt={p.name}
          fill
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
          className="object-cover transition-transform duration-300 motion-safe:group-hover:scale-[1.03]"
        />
        {hasDiscount && (
          <Badge className="absolute left-2 top-2">{p.discountPercent}% off</Badge>
        )}
        {p.availability === "low_stock" && (
          <span className="absolute right-2 top-2 rounded-full bg-warning px-2 py-0.5 text-[10px] font-semibold text-warning-foreground">
            Low stock
          </span>
        )}
        {p.availability === "out_of_stock" && (
          <span className="absolute right-2 top-2 rounded-full bg-foreground/80 px-2 py-0.5 text-[10px] font-semibold text-background">
            Out of stock
          </span>
        )}
      </Link>
      <CardContent className="flex flex-1 flex-col gap-1 p-4">
        <p className="text-xs text-muted-foreground">{p.store.name} · {p.category.name}</p>
        <Link href={`/products/${p._id}`} className="line-clamp-2 text-sm font-semibold text-foreground hover:text-primary">
          {p.name}
        </Link>
        <p className="text-xs text-muted-foreground">Per {p.unit}</p>
        <div className="mt-auto flex items-baseline gap-2 pt-2">
          <span className="text-base font-bold text-primary">{formatUSD(p.effectivePrice)}</span>
          {hasDiscount && (
            <span className="text-xs text-muted-foreground line-through">{formatUSD(p.price)}</span>
          )}
        </div>
      </CardContent>
      <CardFooter className="flex-col gap-2 p-4 pt-0">
        <AddToCartButton productId={p._id} stock={p.stock} />
        <Link href={`/products/${p._id}`} className="text-xs font-medium text-muted-foreground hover:text-primary">
          View Details
        </Link>
      </CardFooter>
    </Card>
  );
}

