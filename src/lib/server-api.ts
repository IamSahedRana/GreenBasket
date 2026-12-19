import { api } from "@/lib/api";
import type { Category, Product, Store } from "@/types/api";

export async function getCategories(): Promise<Category[]> {
  try {
    const res = await api<Category[]>("/categories");
    return res.data;
  } catch {
    return [];
  }
}

export async function getStores(): Promise<Store[]> {
  try {
    const res = await api<Store[]>("/stores");
    return res.data;
  } catch {
    return [];
  }
}

type ProductParams = {
  q?: string;
  category?: string;
  store?: string;
  minPrice?: number;
  maxPrice?: number;
  inStock?: boolean;
  discount?: boolean;
  sort?: "newest" | "price_asc" | "price_desc" | "discount";
  page?: number;
  limit?: number;
};

export async function getProducts(params?: ProductParams): Promise<Product[]> {
  try {
    const res = await api<Product[]>("/products", { query: params });
    return res.data;
  } catch {
    return [];
  }
}
