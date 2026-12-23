import type { CSSProperties } from "react";
import Link from "next/link";
import type { Locale } from "@/shared/i18n/config";
import type { Dictionary } from "@/shared/i18n/get-dictionary";
import { pick } from "@/shared/lib/localized";
import { ArrowRight } from "@/shared/ui/icons";
import { Img } from "@/shared/ui/Img";
import { HILL, RING_RADIUS } from "../lib/hill";
import { getFlagshipProducts, rangeText } from "../lib/queries";
import { WHEEL_SCREENS, wheelPlace } from "../lib/wheel";
import { FlagshipMotion } from "./Flagship.motion";

const RING_REPEAT = 7;

/**
 * Top of the Products page (ref. Agrumea, home): the client's first-priority
 * products stand on a terraced hill that turns with the scroll; the one on top
 * has its name and key figures in the hill. Layout: globals.css, ".wheel-".
 * Without motion it is a plain grid.
 */
export function Flagship({ lang, t }: { lang: Locale; t: Dictionary }) {
  const s = t.productsPage;
  const products = getFlagshipProducts();
  return (
    <FlagshipMotion className="relative bg-paper">
      <div className="wheel-track" style={{ "--screens": (products.length - 1) * WHEEL_SCREENS } as CSSProperties}>
      <div className="wheel-stage">
        <h1 data-intro className="wheel-title container-x text-center font-display text-balance leading-[0.95] tracking-[-0.035em] text-forest">
          {s.title}
        </h1>
        <div data-intro aria-hidden="true" className="wheel-hill">
          <svg viewBox="-1000 -1000 2000 2000" className="wheel-disc size-full">
            {HILL.map((ring) => (
              <path key={ring.d.slice(0, 24)} d={ring.d} fill={ring.fill} />
            ))}
            <path id="wheel-ring" d={`M0 ${-RING_RADIUS}A${RING_RADIUS} ${RING_RADIUS} 0 1 1 0 ${RING_RADIUS}A${RING_RADIUS} ${RING_RADIUS} 0 1 1 0 ${-RING_RADIUS}`} fill="none" />
            <text className="whitespace-pre fill-paper/80 font-display text-[27px]" textLength={RING_RADIUS * Math.PI * 2 - 4}>
              <textPath href="#wheel-ring" textLength={RING_RADIUS * Math.PI * 2 - 4}>
                {`${s.ring}   ·   `.repeat(RING_REPEAT)}
              </textPath>
            </text>
          </svg>
        </div>
        <ul className="wheel-list">
          {products.map((p, i) => {
            const { angle, scale, opacity } = wheelPlace(i, 0, products.length);
            const href = `/${lang}/products/${p.slug}`;
            return (
              <li key={p.slug} className="wheel-product">
                {/* The name below is the same link, so this one stays out of the tab order. */}
                <Link href={href} tabIndex={-1} aria-hidden="true" data-intro className="wheel-item" style={{ "--angle": `${angle}deg`, "--scale": scale, "--fade": opacity } as CSSProperties}>
                  <Img src={p.cutout} alt="" draggable={false} loading={i < 3 || i > products.length - 3 ? "eager" : "lazy"} sizes="(min-width: 768px) 34vh, 64vw" className="wheel-photo" />
                </Link>
                <div className="wheel-info">
                  <h2 className="mx-auto max-w-[9em] font-display text-balance leading-none tracking-[-0.025em] text-[clamp(2rem,min(4vw,6.6svh),4.5rem)]">
                    <Link href={href}>{pick(p.name, lang)}</Link>
                  </h2>
                  <p className="mt-3 text-balance text-[15px] leading-snug md:mt-4 md:text-[17px]">{[pick(p.size, lang), pick(p.packing[0].label, lang), `${rangeText(p.storageC, lang)}°C`].join(" · ")}</p>
                  <Link href={href} tabIndex={-1} aria-hidden="true" className="wheel-open mt-4 inline-flex items-center gap-2 border-b border-current pb-1 text-[15px] font-bold">
                    {s.open}
                    <ArrowRight className="size-4" />
                  </Link>
                </div>
              </li>
            );
          })}
        </ul>
        <span aria-hidden="true" className="wheel-pointer">
          <span>{s.open}</span>
        </span>
      </div>
      </div>
    </FlagshipMotion>
  );
}
