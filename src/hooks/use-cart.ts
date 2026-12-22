"use client";

import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { useCurrentUser } from "@/hooks/use-current-user";
import type { Cart } from "@/types/api";

type GuestItem = { productId: string; quantity: number };
const GUEST_KEY = "greenbasket_guest_cart";

function readGuest(): GuestItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(GUEST_KEY);
    const parsed = raw ? (JSON.parse(raw) as unknown) : [];
    return Array.isArray(parsed)
      ? parsed.filter((i) => i && typeof i.productId === "string" && Number.isFinite(i.quantity) && i.quantity > 0)
      : [];
  } catch {
    return [];
  }
}

function writeGuest(items: GuestItem[]) {
  localStorage.setItem(GUEST_KEY, JSON.stringify(items));
  window.dispatchEvent(new Event("guest-cart-change"));
}

export function useCart() {
  const { user } = useCurrentUser();
  const qc = useQueryClient();
  const enabled = user?.role === "customer";
  const [guestItems, setGuestItems] = useState<GuestItem[]>([]);

  useEffect(() => {
    const sync = () => setGuestItems(readGuest());
    sync();
    window.addEventListener("guest-cart-change", sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener("guest-cart-change", sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  const cartQuery = useQuery({
    queryKey: ["cart"],
    queryFn: () => api<Cart>("/cart"),
    enabled,
  });

  useEffect(() => {
    if (!enabled) return;
    const pending = readGuest();
    if (pending.length === 0) return;
    void (async () => {
      for (const item of pending) {
        try {
          await api<Cart>("/cart/items", { method: "POST", body: { productId: item.productId, quantity: item.quantity } });
        } catch {
          // keep going; item may be unavailable or from another store
        }
      }
      writeGuest([]);
      await qc.invalidateQueries({ queryKey: ["cart"] });
    })();
  }, [enabled, qc]);

  const invalidate = () => qc.invalidateQueries({ queryKey: ["cart"] });

  const addItem = useMutation({
    mutationFn: async (input: { productId: string; quantity?: number; replace?: boolean }) => {
      if (!enabled) {
        const qty = Math.max(1, input.quantity ?? 1);
        const current = readGuest();
        const found = current.find((i) => i.productId === input.productId);
        const next = found
          ? current.map((i) => (i.productId === input.productId ? { ...i, quantity: i.quantity + qty } : i))
          : [...current, { productId: input.productId, quantity: qty }];
        writeGuest(next);
        return null as unknown as Cart;
      }
      return api<Cart>("/cart/items", { method: "POST", body: input });
    },
    onSuccess: () => {
      if (enabled) invalidate();
    },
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

  const serverCount = (cartQuery.data?.data.items ?? []).reduce((sum, i) => sum + (i.unavailable ? 0 : i.quantity), 0);
  const guestCount = guestItems.reduce((sum, i) => sum + i.quantity, 0);
  const itemCount = enabled ? serverCount : guestCount;

  return { cartQuery, addItem, updateItem, removeItem, clearCart, itemCount, enabled };
}
