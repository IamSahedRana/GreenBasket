"use client";

import { createContext, useContext } from "react";
import type { Store } from "@/types/api";

export type ManagerStoreCtx = { store: Store | null; hasStore: boolean; loading: boolean; noStore: boolean };

export const ManagerStoreContext = createContext<ManagerStoreCtx>({
  store: null,
  hasStore: false,
  loading: true,
  noStore: false,
});

export const useManagerStore = () => useContext(ManagerStoreContext);
