"use client";

import { useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Loader2, ShoppingCart } from "lucide-react";
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { useCurrentUser } from "@/hooks/use-current-user";
import { useCart } from "@/hooks/use-cart";
import { ApiError } from "@/lib/api";
import { cn } from "cn";

type Props = {
  productId: string;
  stock: number;
  quantity?: number;
  className?: string;
};

export function AddToCartButton({ productId, stock, quantity = 1, className }: Props) {
  const { user } = useCurrentUser();
  const { addItem } = useCart();
  const router = useRouter();
  const pathname = usePathname();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [conflictMsg, setConflictMsg] = useState("");
  const outOfStock = stock <= 0;
  const busy = addItem.isPending;

  const doAdd = async (replace?: boolean) => {
    try {
      await addItem.mutateAsync({ productId, quantity, replace });
      toast.success("Added to cart", {
        action: { label: "View cart", onClick: () => router.push("/dashboard/cart") },
      });
    } catch (err) {
      if (err instanceof ApiError && err.status === 409 && err.code === "DIFFERENT_STORE") {
        setConflictMsg(err.message);
        setConfirmOpen(true);
        return;
      }
      toast.error(err instanceof Error ? err.message : "Could not add to cart.");
    }
  };

  const handleClick = () => {
    if (outOfStock || busy) return;
    if (!user) {
      router.push(`/login?redirect=${encodeURIComponent(pathname)}`);
      return;
    }
    if (user.role === "manager" || user.role === "admin") {
      toast.error("Only customers can shop");
      return;
    }
    void doAdd();
  };

  return (
    <>
      <Button type="button" className={cn("w-full", className)} disabled={outOfStock || busy} onClick={handleClick}>
        {busy ? <Loader2 className="size-4 animate-spin" data-icon="inline-start" /> : <ShoppingCart data-icon="inline-start" />}
        {outOfStock ? "Out of stock" : "Add to Cart"}
      </Button>

      <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Replace cart?</AlertDialogTitle>
            <AlertDialogDescription>{conflictMsg}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep current cart</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                setConfirmOpen(false);
                void doAdd(true);
              }}
            >
              Replace cart
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
