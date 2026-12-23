"use client";

import { useSyncExternalStore } from "react";
import { parseCart, setLine, startAmount, type CartLine } from "./lib/cart";

/**
 * The cart lives in this browser only (localStorage): there are no accounts,
 * and it becomes a quote request when the form is sent. Every page and open
 * tab shows the same cart. Without localStorage it lasts until the page closes.
 */
const KEY = "bsl-cart";
const EMPTY: readonly CartLine[] = [];
const listeners = new Set<() => void>();
let lines: readonly CartLine[] | null = null;

function read() {
  if (lines) return lines;
  try {
    lines = parseCart(localStorage.getItem(KEY));
  } catch {
    lines = EMPTY;
  }
  return lines;
}

function write(next: readonly CartLine[]) {
  lines = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // private mode or full storage: keep it in memory
  }
  listeners.forEach((l) => l());
}

const onStorage = (e: StorageEvent) => {
  if (e.key !== KEY && e.key !== null) return;
  lines = null;
  listeners.forEach((l) => l());
};

function subscribe(listener: () => void) {
  if (listeners.size === 0) window.addEventListener("storage", onStorage);
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) {
      window.removeEventListener("storage", onStorage);
      lines = null; // nobody listens to other tabs now: read again next time
    }
  };
}

/** The products in the cart; empty in the static HTML. */
export const useCart = () => useSyncExternalStore(subscribe, read, () => EMPTY);

export const putInCart = (line: CartLine) => write(setLine(read(), line));
export const removeFromCart = (slug: string) => write(read().filter((l) => l.slug !== slug));
export const emptyCart = () => write(EMPTY);

/** Asking for a quote from a product page with nothing in the cart yet: start with that product. */
export function startCart(slugs: readonly string[]) {
  if (read().length === 0 && slugs.length) write(slugs.map((slug) => ({ slug, ...startAmount() })));
}

/** Drops products that are no longer on offer. */
export function keepInCart(known: readonly string[]) {
  const kept = read().filter((l) => known.includes(l.slug));
  if (kept.length !== read().length) write(kept);
}
