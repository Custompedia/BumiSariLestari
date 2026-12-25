"use client";

import { useState, type ComponentProps } from "react";
import Link from "next/link";

/**
 * A link to a page that is made on request (products, articles): it is fetched as soon as a pointer, finger or the
 * keyboard reaches the link, so the click itself does not wait.
 */
export function CardLink(props: Omit<ComponentProps<typeof Link>, "prefetch" | "onPointerEnter" | "onTouchStart" | "onFocus">) {
  const [near, setNear] = useState(false);
  const approach = () => setNear(true);
  return <Link {...props} prefetch={near || null} onPointerEnter={approach} onTouchStart={approach} onFocus={approach} />;
}
