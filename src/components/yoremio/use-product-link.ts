"use client";

import { useEffect, useState } from "react";
import type { ProductDto } from "@/lib/api";

export type ProductDraft = { amount: number; note: string; price?: string };

type Selection = { id: number; draft?: ProductDraft };

export function productLink(id: number) {
  return new URL("/?urun=" + id, window.location.origin).href;
}

export function useProductLink() {
  const [selection, setSelection] = useState<Selection | null>(null);

  useEffect(() => {
    function sync() {
      const params = new URLSearchParams(window.location.search);
      const raw = params.get("urun");
      const id = raw && /^\d+$/.test(raw) ? Number(raw) : 0;
      setSelection(id > 0 && id <= 2147483647 && !params.has("token") ? { id } : null);
    }
    sync();
    window.addEventListener("popstate", sync);
    return () => window.removeEventListener("popstate", sync);
  }, []);

  function open(product: ProductDto) {
    if (selection?.id === product.id) return;
    const url = productLink(product.id);
    if (selection) {
      window.history.replaceState({ fromCatalog: window.history.state?.fromCatalog }, "", url);
    } else {
      window.history.pushState({ fromCatalog: true }, "", url);
    }
    setSelection({ id: product.id });
  }

  function close() {
    if (window.history.state?.fromCatalog) {
      window.history.back();
    } else {
      window.history.replaceState(null, "", window.location.pathname);
      setSelection(null);
    }
  }

  function save(draft: ProductDraft) {
    if (selection) setSelection({ id: selection.id, draft });
  }

  return { selection, open, close, save };
}
