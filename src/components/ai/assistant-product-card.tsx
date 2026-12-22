import Image from "next/image";
import Link from "next/link";
import { AddToCartButton } from "@/components/product/add-to-cart-button";
import { formatUSD } from "@/lib/format";
import type { Product } from "@/types/api";

export function AssistantProductCard({ product }: { product: Product }) {
  return (
    <div className="w-40 shrink-0 rounded-md border bg-card p-2">
      <div className="relative mb-2 aspect-square overflow-hidden rounded-sm bg-muted">
        <Image src={product.image} alt={product.name} fill sizes="160px" className="object-cover" />
      </div>
      <Link
        href={`/products/${product._id}`}
        className="line-clamp-2 min-h-8 text-xs font-semibold hover:text-primary"
      >
        {product.name}
      </Link>
      <p className="mt-0.5 text-[11px] text-muted-foreground">Per {product.unit}</p>
      <div className="mt-1 flex items-baseline gap-1">
        <span className="text-sm font-bold text-primary">{formatUSD(product.effectivePrice)}</span>
        {product.stock <= 0 && <span className="text-[10px] text-destructive">Out of stock</span>}
      </div>
      <AddToCartButton productId={product._id} stock={product.stock} className="mt-2 h-7 px-2 text-xs" />
      <Link href={`/products/${product._id}`} className="mt-1 block text-center text-[11px] text-muted-foreground hover:text-primary">
        View details
      </Link>
    </div>
  );
}
