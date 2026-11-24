"use client";

import React, { createContext, useContext } from "react";
import type { Category, Product } from "@/data/products";
import type { StoreSettings } from "@/lib/catalog";

type CatalogValue = {
  products: Product[];
  categories: Category[];
  settings: StoreSettings;
};

const CatalogContext = createContext<CatalogValue | null>(null);

// Live catalogue (from the database, cached on the server) for client components.
export function CatalogProvider({ value, children }: { value: CatalogValue; children: React.ReactNode }) {
  return <CatalogContext value={value}>{children}</CatalogContext>;
}

export function useCatalog(): CatalogValue {
  const ctx = useContext(CatalogContext);
  if (!ctx) throw new Error("useCatalog must be used within a CatalogProvider");
  return ctx;
}
