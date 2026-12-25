"use client";

import { useEffect, useState } from "react";
import { API_URL } from "./api";

export type CatalogStatus = "loading" | "ready" | "error";

/** Loads the items customers can order, cheapest first. Items switched off in the admin are left out. */
export function useCatalog<T extends { price?: number; isAvailable?: boolean }>(path: "products" | "hampers") {
  const [items, setItems] = useState<T[]>([]);
  const [status, setStatus] = useState<CatalogStatus>("loading");

  useEffect(() => {
    let cancelled = false;
    fetch(`${API_URL}/${path}`)
      .then((res) => {
        if (!res.ok) throw new Error(`Request failed with status ${res.status}`);
        return res.json();
      })
      .then((data: T[]) => {
        if (cancelled) return;
        setItems(
          data
            .filter((item) => item.isAvailable !== false)
            .sort((a, b) => (a.price || 0) - (b.price || 0))
        );
        setStatus("ready");
      })
      .catch((err) => {
        console.error(`Error fetching ${path}:`, err);
        if (!cancelled) setStatus("error");
      });
    return () => {
      cancelled = true;
    };
  }, [path]);

  return { items, status };
}

export const CATALOG_ERROR = "We couldn't load this right now. Please refresh, or message us on WhatsApp to order.";
