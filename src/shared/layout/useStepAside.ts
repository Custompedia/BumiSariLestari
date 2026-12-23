"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

/** True while any element matching `selector` is on screen: floating buttons then make room for it. */
export function useStepAside(selector: string) {
  const pathname = usePathname();
  const [aside, setAside] = useState(false);

  // Every page renders its own footer: observe again after each navigation.
  useEffect(() => {
    const targets = document.querySelectorAll(selector);
    if (!targets.length) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- nothing to avoid on this page: show the button again
      setAside(false);
      return;
    }
    const visible = new Set<Element>();
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (e.isIntersecting) visible.add(e.target);
        else visible.delete(e.target);
      }
      setAside(visible.size > 0);
    });
    targets.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [pathname, selector]);

  return aside;
}
