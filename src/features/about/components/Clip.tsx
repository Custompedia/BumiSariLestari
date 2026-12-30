"use client";

import { useEffect, useRef } from "react";
import { prefersReducedMotion } from "@/shared/motion/gsap";

/** As scripts/photo-look.py does to the photos: calmer colour, a little warmer. */
const LOOK = "sepia(0.28) saturate(0.85) contrast(1.06)";

/** Short silent film from the packing house. Loads and plays only while in view; a still photo for reduced motion. */
export function Clip({ src, poster, label, className }: { src: string; poster: string; label: string; className?: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const video = ref.current;
    if (!video || prefersReducedMotion()) return;
    const seen = new IntersectionObserver(([entry]) => {
      // play() is refused in some power-saving modes: the poster stays, which is fine
      if (entry.isIntersecting) video.play().catch(() => {});
      else video.pause();
    });
    seen.observe(video);
    return () => seen.disconnect();
  }, []);
  return <video ref={ref} src={src} poster={poster} aria-label={label} muted loop playsInline preload="none" className={className} style={{ filter: LOOK }} />;
}
