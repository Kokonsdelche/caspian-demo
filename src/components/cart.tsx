"use client";

import { useSyncExternalStore } from "react";

export type CartItem = { id: string; qty: number };

const KEY = "caspian_cart";
let current = "[]";

function snapshot() {
  if (typeof window === "undefined") return "[]";
  const next = localStorage.getItem(KEY) ?? "[]";
  if (next !== current) current = next;
  return current;
}

function emit(items: CartItem[]) {
  current = JSON.stringify(items);
  localStorage.setItem(KEY, current);
  window.dispatchEvent(new Event("caspian-cart"));
}

function parse(raw: string): CartItem[] {
  try {
    const data = JSON.parse(raw) as CartItem[];
    if (!Array.isArray(data)) return [];
    return data.filter((item) => item && typeof item.id === "string" && item.qty > 0);
  } catch {
    return [];
  }
}

function subscribe(onStoreChange: () => void) {
  window.addEventListener("caspian-cart", onStoreChange);
  window.addEventListener("storage", onStoreChange);
  return () => {
    window.removeEventListener("caspian-cart", onStoreChange);
    window.removeEventListener("storage", onStoreChange);
  };
}

export function useHydrated() {
  return useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
}

export function useCart() {
  const raw = useSyncExternalStore(subscribe, snapshot, () => "[]");
  const items = parse(raw);

  return {
    items,
    count: items.reduce((sum, item) => sum + item.qty, 0),
    add(id: string, stock: number) {
      const next = parse(snapshot());
      const found = next.find((item) => item.id === id);
      if (!found) emit([...next, { id, qty: 1 }]);
      else if (found.qty < stock) emit(next.map((item) => (item.id === id ? { ...item, qty: item.qty + 1 } : item)));
    },
    setQty(id: string, qty: number, stock: number) {
      if (!Number.isFinite(qty)) return;
      const next = parse(snapshot()).filter((item) => item.id !== id);
      const safe = Math.max(0, Math.min(stock, Math.floor(qty)));
      if (safe > 0) next.push({ id, qty: safe });
      emit(next);
    },
    remove(id: string) {
      emit(parse(snapshot()).filter((item) => item.id !== id));
    },
    clear() {
      emit([]);
    },
  };
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  return children;
}
