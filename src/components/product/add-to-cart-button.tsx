"use client";

import { usePathname, useRouter } from "next/navigation";
import { ShoppingCart } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useCurrentUser } from "@/hooks/use-current-user";
import { cn } from "cn";

type Props = {
  stock: number;
  quantity?: number;
  className?: string;
};

export function AddToCartButton({ stock, quantity = 1, className }: Props) {
  void quantity;
  const { user } = useCurrentUser();
  const router = useRouter();
  const pathname = usePathname();
  const outOfStock = stock <= 0;

  const handleClick = () => {
    if (outOfStock) return;
    if (!user) {
      router.push(`/login?redirect=${encodeURIComponent(pathname)}`);
      return;
    }
    toast.info("Cart is coming in the next step");
  };

  return (
    <Button
      type="button"
      className={cn("w-full", className)}
      disabled={outOfStock}
      onClick={handleClick}
    >
      <ShoppingCart data-icon="inline-start" />
      {outOfStock ? "Out of stock" : "Add to Cart"}
    </Button>
  );
}
