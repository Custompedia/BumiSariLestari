"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { gsap, prefersReducedMotion, useGSAP } from "@/shared/motion/gsap";
import { closeIntro, isIntroOpen, openIntro } from "@/shared/motion/intro";
import { BODY, EMBLEM_GREEN, EMBLEM_VIEWBOX, GLOBE, LEAVES, STEM_LINE } from "./emblem";
import { playsLoader } from "./nav";

/** Longest wait for the first photo and the fonts before the page is shown anyway. */
const MAX_WAIT = 6000;
/** Seconds from the start of the lift until the hero text is in view. */
const LEAD = 0.2;
/** Between pages the logo draws itself this much faster than on the first load. */
const REPLAY_SPEED = 1.7;

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

/** The photo at the top of the page (fetchPriority="high"), downloaded and decoded. */
function firstPhotos() {
  const photos = document.querySelectorAll<HTMLImageElement>('main img[fetchpriority="high"]');
  // decode() also waits for the download; a broken image must not hold the page back
  return Promise.all(Array.from(photos, (img) => img.decode().catch(() => {})));
}

/**
 * Opens the page's animations outside the GSAP context of the sheet. Created
 * inside it they would belong to the sheet too, and be reverted (texts vanish,
 * then pop back) at the moment the sheet is removed.
 */
const openPage = (lead = 0) => queueMicrotask(() => openIntro(lead));

/**
 * `href` is the page the sheet leads to; null on the first load. `back`: the
 * browser is already changing the page, so the sheet covers it at once.
 */
type Run = { href: string | null; back?: boolean };

/**
 * When the sheet between two pages began to draw. Changing the language puts a
 * new root layout in place, and with it a new Loader and a new sheet: that one
 * picks the drawing up where the old one was, instead of starting it again.
 */
let drawingSince: number | null = null;

/**
 * Listeners on window run in the order they were added (capture makes no
 * difference there), and the router changes the page inside its own. This one
 * is added when the module loads, before the router's, so the sheet is first.
 */
let onPopState: (() => void) | null = null;
if (typeof window !== "undefined") window.addEventListener("popstate", () => onPopState?.());

/**
 * Plays the loader sheet when the site is opened and whenever a link leads to
 * home, another menu page (About, Products, News, Contact) or the other
 * language, or the browser's back button to home. Everything else changes the
 * page directly.
 */
export function Loader() {
  const [run, setRun] = useState<Run | null>(() => (isIntroOpen() ? null : { href: null }));
  const pathname = usePathname();
  const leading = Boolean(run?.href);

  useEffect(() => {
    // Capture phase: this must come before the click handler of next/link, which leaves a prevented click alone.
    const onClick = (e: MouseEvent) => {
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || prefersReducedMotion()) return;
      const link = e.target instanceof Element ? e.target.closest<HTMLAnchorElement>("a[href]") : null;
      if (!link || link.origin !== location.origin || (link.target && link.target !== "_self") || link.hasAttribute("download")) return;
      if (leading) return e.preventDefault(); // already on the way to a page
      if (!playsLoader(location.pathname, link.pathname)) return;
      e.preventDefault();
      setRun({ href: link.pathname + link.search + link.hash });
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [leading]);

  useEffect(() => {
    if (run) return;
    onPopState = () => {
      const to = location.pathname;
      if (to !== `/${to.split("/")[1]}` || !playsLoader(pathname, to) || prefersReducedMotion()) return;
      closeIntro();
      setRun({ href: to, back: true });
    };
    return () => {
      onPopState = null;
    };
  }, [run, pathname]);

  return run && <Sheet key={run.href} {...run} onDone={() => setRun(null)} />;
}

/**
 * The sheet: the globe appears, a stem grows out of it, its four leaves
 * open one by one, the company name wipes in, then the sheet lifts off the page.
 *
 * The drawing is plain CSS (globals.css, ".loader"), so it starts with the first
 * paint instead of waiting for React. This component only decides when to lift:
 * once the drawing is done and the first photo and the fonts are ready. On the
 * way to another page it first rises over the old page and changes the page
 * behind itself. Hidden without JavaScript and for visitors who prefer reduced motion.
 */
function Sheet({ href, back, onDone }: Run & { onDone: () => void }) {
  const root = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const pathname = usePathname();
  const arrive = useRef(() => {});

  const here = href?.split(/[?#]/)[0] === pathname;

  // The new page is in the document from this commit on.
  useLayoutEffect(() => {
    if (here) arrive.current();
  }, [here]);

  useGSAP(
    (_, contextSafe) => {
      const el = root.current;
      if (!el || !contextSafe) return;
      // Reduced motion, or scripts came so late that the CSS fallback already removed the sheet.
      if (prefersReducedMotion() || getComputedStyle(el).visibility === "hidden") {
        openPage();
        return onDone();
      }
      el.style.animation = "none"; // scripts are running: the fallback is not needed

      // Nothing scrolls behind the sheet (Lenis listens on window, so it never sees these).
      const block = (e: Event) => {
        e.preventDefault();
        e.stopPropagation();
      };
      el.addEventListener("wheel", block, { passive: false });
      el.addEventListener("touchmove", block, { passive: false });

      const lift = contextSafe(() => {
        drawingSince = null;
        gsap
          .timeline({ onComplete: onDone })
          .to(".loader-logo", { y: -40, opacity: 0, duration: 0.5, ease: "power1.in" }, 0)
          .add(() => openPage(LEAD), 0.05)
          .to(el, { yPercent: -100, duration: 1.05, ease: "power3.inOut" }, 0.05) // starts while the logo fades: no empty screen in between;
      });

      let cancelled = false;
      const drawing = el.getAnimations({ subtree: true });
      const drawn = Promise.allSettled(drawing.map((a) => a.finished));
      let arrived = Promise.resolve();
      if (href) {
        drawingSince = performance.now();
        drawing.forEach((a) => (a.playbackRate = REPLAY_SPEED));
        if (!here) arrived = new Promise((resolve) => (arrive.current = resolve));
      }
      if (!href && drawingSince !== null) {
        const drawnFor = (performance.now() - drawingSince) * REPLAY_SPEED;
        drawing.forEach((a) => {
          a.playbackRate = REPLAY_SPEED;
          a.currentTime = drawnFor;
        });
      }
      if (href && !back) {
        const go = () => {
          closeIntro();
          router.push(href);
        };
        gsap.fromTo(el, { yPercent: 100 }, { yPercent: 0, duration: 0.65, ease: "power3.inOut", onComplete: go });
      }
      const ready = Promise.all([drawn, arrived.then(firstPhotos), document.fonts.ready]);
      Promise.race([ready, wait(MAX_WAIT)])
        .then(() => wait(200)) // the finished logo holds for a beat
        .then(() => {
          if (!cancelled) lift();
        });

      return () => {
        cancelled = true;
        el.removeEventListener("wheel", block);
        el.removeEventListener("touchmove", block);
      };
    },
    { scope: root },
  );

  return (
    <div ref={root} aria-hidden="true" className="loader fixed inset-0 z-[100] place-items-center bg-paper">
      <div className="loader-logo flex w-[min(78vw,26rem)] flex-col items-center gap-3">
        <svg viewBox={EMBLEM_VIEWBOX} className="w-[48%] overflow-visible" fill={EMBLEM_GREEN}>
          <clipPath id="loader-oval">
            <ellipse {...GLOBE} />
          </clipPath>
          {/* the stem without the globe; the two overlap by a hair, so no seam shows */}
          <mask id="loader-stem" maskUnits="userSpaceOnUse" x="-20" y="-20" width="520" height="500">
            <path className="loader-stem-line" d={STEM_LINE} pathLength={1} fill="none" stroke="#fff" strokeWidth={110} />
            <ellipse {...GLOBE} rx={GLOBE.rx - 2} ry={GLOBE.ry - 2} fill="#000" />
          </mask>
          <g className="loader-globe" style={{ transformOrigin: `${GLOBE.cx}px ${GLOBE.cy}px` }}>
            <path d={BODY} fillRule="evenodd" clipPath="url(#loader-oval)" />
          </g>
          <path d={BODY} fillRule="evenodd" mask="url(#loader-stem)" />
          {LEAVES.map((leaf, i) => (
            <path
              key={leaf.id}
              className="loader-leaf"
              d={leaf.d}
              fillRule="evenodd"
              fill={leaf.fill}
              style={{ transformOrigin: leaf.base, animationDelay: `${0.95 + i * 0.13}s` }}
            />
          ))}
        </svg>
        {/* eslint-disable-next-line @next/next/no-img-element -- small static SVG */}
        <img src="/brand/wordmark.svg" alt="" width={1004} height={142} className="loader-name h-auto w-full" />
      </div>
    </div>
  );
}
