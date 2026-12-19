"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { useCurrentUser } from "@/hooks/use-current-user";
import type { Cart } from "@/types/api";

export function useCart() {
  const { user } = useCurrentUser();
  const qc = useQueryClient();
  const enabled = user?.role === "customer";

  const cartQuery = useQuery({
    queryKey: ["cart"],
    queryFn: () => api<Cart>("/cart"),
    enabled,
  });

  const invalidate = () => qc.invalidateQueries({ queryKey: ["cart"] });

  const addItem = useMutation({
    mutationFn: (input: { productId: string; quantity?: number; replace?: boolean }) =>
      api<Cart>("/cart/items", { method: "POST", body: input }),
    onSuccess: invalidate,
  });

  const updateItem = useMutation({
    mutationFn: (input: { productId: string; quantity: number }) =>
      api<Cart>(`/cart/items/${input.productId}`, { method: "PATCH", body: { quantity: input.quantity } }),
    onSuccess: invalidate,
  });

  const removeItem = useMutation({
    mutationFn: (productId: string) => api<Cart>(`/cart/items/${productId}`, { method: "DELETE" }),
    onSuccess: invalidate,
  });

  const clearCart = useMutation({
    mutationFn: () => api<Cart>("/cart", { method: "DELETE" }),
    onSuccess: invalidate,
  });

  const itemCount = (cartQuery.data?.data.items ?? []).reduce((sum, i) => sum + (i.unavailable ? 0 : i.quantity), 0);

  return { cartQuery, addItem, updateItem, removeItem, clearCart, itemCount, enabled };
}
