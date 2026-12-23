"use client";

import { cn } from "@/shared/lib/cn";
import { fill } from "@/shared/lib/fill";
import { useCart } from "../store";

/** Number of products in the cart, on the Request a Quote tab and the phone bar. Nothing while the cart is empty. */
export function CartCount({ label, className }: { label: string; className?: string }) {
  const count = useCart().length;
  if (!count) return null;
  return (
    // a new key plays the little jump again
    <span key={count} className={cn("cart-count grid h-6 min-w-6 place-items-center rounded-full bg-sun px-1.5 text-[13px] font-extrabold leading-none tabular-nums text-forest-deep", className)}>
      <span aria-hidden="true">{count}</span>
      <span className="sr-only"> {fill(label, { count })}</span>
    </span>
  );
}
