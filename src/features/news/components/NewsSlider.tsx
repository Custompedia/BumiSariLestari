"use client";

import Link from "next/link";
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode, type TouchEvent } from "react";
import type { Dictionary } from "@/shared/i18n/get-dictionary";
import { cn } from "@/shared/lib/cn";
import { fill } from "@/shared/lib/fill";
import { BLURRED, SHARP } from "@/shared/motion/blur";
import { gsap, prefersReducedMotion, ScrollTrigger } from "@/shared/motion/gsap";
import { inOrder } from "@/shared/motion/queue";
import { WIPE_EASE, wipeScene } from "@/shared/motion/scene";
import { useLenis } from "@/shared/motion/SmoothScroll";
import { ArrowRight } from "@/shared/ui/icons";
import { Placeholder } from "@/shared/ui/Placeholder";

/** Every article rests, then the next one wipes over it, all driven by the scroll. */
const SCENE = wipeScene(0.5);
/** Seconds for a jump with the arrows, thumbnails or a swipe. */
const JUMP = 1.4;
const SWIPE_PX = 45;

export type NewsSlide = {
  slug: string;
  title: string;
  category?: string;
  /** Machine-readable and written date. */
  date: string;
  dateText: string;
  /** Label of an example article. */
  example?: string;
  /** Rendered on the server: the full-screen photo and its thumbnail. */
  photo: ReactNode;
  thumb: ReactNode;
};

type Props = {
  slides: readonly NewsSlide[];
  /** The news page; an article is at `${href}/${slug}`. */
  href: string;
  s: Pick<Dictionary["home"]["latestNews"], "read" | "link" | "slider">;
  /** Lies on top of the photos, inside the part that holds still. */
  children?: ReactNode;
};

const roundButton = "grid size-10 shrink-0 place-items-center rounded-full bg-paper text-forest transition-colors duration-200 hover:bg-sun";

/**
 * Full-screen news slider (ref. Delta Cafés, Journal): one article at a time
 * with a strip of thumbnails. The stage holds still while the page scrolls
 * through the articles, and moves on after the last one; a line runs across the
 * active thumbnail as its article is scrolled through. One timeline holds all
 * changes: the scroll runs it, and arrows, thumbnails and swipes scroll to an
 * article, so they always agree. On a very low screen nothing holds and a jump
 * plays the timeline itself; with reduced motion it just shows the article.
 */
export function NewsSlider({ slides, href, s, children }: Props) {
  const scene = useRef<HTMLDivElement>(null);
  const strip = useRef<HTMLDivElement>(null);
  const changes = useRef<gsap.core.Timeline | null>(null);
  const hold = useRef<ScrollTrigger | null>(null);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const [active, setActive] = useState(0);
  const lenis = useLenis();
  const count = slides.length;

  const goTo = (next: number) => {
    const at = SCENE.openAt(next);
    const trigger = hold.current;
    if (!trigger) {
      gsap.to(changes.current, { time: at, duration: prefersReducedMotion() ? 0 : JUMP, ease: "power2.inOut", overwrite: true });
      return;
    }
    const y = trigger.start + ((trigger.end - trigger.start) * at) / SCENE.screens(count);
    if (lenis.current) lenis.current.scrollTo(y, { duration: JUMP, easing: gsap.parseEase("power2.inOut"), force: true });
    else window.scrollTo({ top: y, behavior: "smooth" });
  };
  const step = (direction: 1 | -1) => goTo((active + direction + count) % count);

  // A layout effect, so this joins the queue before the sections around it: they measure the page with the extra height.
  useLayoutEffect(() => {
    if (count < 2) return;
    const el = scene.current!;
    let tl: gsap.core.Timeline;
    const context = gsap.context(() => {
      const [photos, words] = [gsap.utils.toArray<HTMLElement>(".slide-photo"), gsap.utils.toArray<HTMLElement>(".slide-words")];
      const { wipe } = SCENE;
      gsap.set(photos, { visibility: "visible" }); // from the second on they wait behind their closed clip
      const follow = () => {
        const { index, progress } = SCENE.activeAt(tl.time(), count);
        strip.current?.style.setProperty("--p", progress.toFixed(3));
        setActive(index);
      };
      tl = gsap.timeline({ paused: true, defaults: { ease: WIPE_EASE, duration: wipe }, onUpdate: follow });
      photos.forEach((photo, i) => {
        const at = i ? SCENE.wipeStart(i) : 0;
        const until = i < count - 1 ? SCENE.wipeStart(i + 1) + wipe : SCENE.screens(count);
        tl.fromTo(photo.querySelector("img"), { scale: 1.14 }, { scale: 1, duration: until - at, ease: "none" }, at);
        if (!i) return;
        const title = words[i].querySelector("h3");
        tl.fromTo(photo, { clipPath: "inset(0% 0% 0% 100%)" }, { clipPath: "inset(0% 0% 0% 0%)" }, at)
          .fromTo(photo.firstElementChild, { xPercent: 28 }, { xPercent: 0 }, at)
          .to(photos[i - 1].firstElementChild, { xPercent: -18 }, at)
          .fromTo(words[i - 1], SHARP, { ...BLURRED, duration: wipe * 0.4, immediateRender: false }, at)
          .set(words[i - 1], { visibility: "hidden" }, at + wipe * 0.4)
          .set(words[i], { visibility: "visible" }, at + wipe * 0.4)
          // room below the last line for g, y and p
          .fromTo(title, { clipPath: "inset(0% 0% 100% 0%)", y: 72 }, { clipPath: "inset(0% 0% -20% 0%)", y: 0, duration: wipe * 0.6, ease: "power2.out" }, at + wipe * 0.4)
          .fromTo(words[i].querySelectorAll(".slide-soft"), BLURRED, { ...SHARP, duration: wipe * 0.45 }, at + wipe * 0.55);
      });
      tl.set({}, {}, SCENE.screens(count));
      changes.current = tl;
    }, el);

    const mm = gsap.matchMedia();
    const cancel = prefersReducedMotion()
      ? undefined
      : inOrder(() =>
          mm.add("(min-height: 560px)", () => {
            el.classList.add("news-live"); // see globals.css
            const run = ({ progress }: ScrollTrigger) => void tl.time(progress * tl.duration());
            hold.current = ScrollTrigger.create({ trigger: el, start: "top top", end: "bottom bottom", onUpdate: run, onRefresh: run });
            return () => {
              hold.current = null;
              el.classList.remove("news-live");
            };
          }),
        );
    return () => {
      cancel?.();
      mm.revert();
      gsap.killTweensOf(tl);
      context.revert();
      changes.current = null;
    };
  }, [count]);

  useEffect(() => {
    const el = scene.current!;
    // The waiting photos are hidden, so lazy loading may skip them: ask for them shortly before the section.
    const near = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        el.querySelectorAll("img").forEach((img) => (img.loading = "eager"));
        near.disconnect();
      },
      { rootMargin: "100% 0px" },
    );
    near.observe(el);
    return () => near.disconnect();
  }, []);

  const onTouchEnd = (e: TouchEvent) => {
    const start = touch.current;
    touch.current = null;
    if (!start || count < 2) return;
    const dx = e.changedTouches[0].clientX - start.x;
    const dy = e.changedTouches[0].clientY - start.y;
    if (Math.abs(dx) > SWIPE_PX && Math.abs(dx) > Math.abs(dy) * 1.5) step(dx < 0 ? 1 : -1);
  };
  return (
    <div ref={scene} className="relative" style={{ "--screens": SCENE.screens(count) } as CSSProperties}>
      {slides.map((slide, i) => (
        <span key={slide.slug} aria-hidden="true" className="news-stop" style={{ top: `calc(100svh * ${SCENE.openAt(i)})` }} />
      ))}
      <div
        // sideways swipes belong to the slider; otherwise the browser may take one as "go back"
        className="news-stage relative h-svh min-h-[40rem] touch-pan-y touch-pinch-zoom overflow-clip bg-forest-deep"
        onTouchStart={(e) => (touch.current = { x: e.touches[0].clientX, y: e.touches[0].clientY })}
        onTouchEnd={onTouchEnd}
      >
        <div className="news-photos absolute inset-0">
          {slides.map((slide, i) => (
            <div key={slide.slug} className={cn("slide-photo absolute inset-0 overflow-hidden", i > 0 && "invisible")}>
              <div className="size-full">{slide.photo}</div>
            </div>
          ))}
        </div>
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgb(15_39_28/0.72)_0%,rgb(15_39_28/0.42)_30%,rgb(15_39_28/0.62)_50%,rgb(15_39_28/0.9)_100%)] md:bg-[linear-gradient(75deg,rgb(15_39_28/0.72)_0%,rgb(15_39_28/0.4)_42%,transparent_68%),linear-gradient(180deg,rgb(15_39_28/0.55)_0%,rgb(15_39_28/0.24)_34%,rgb(15_39_28/0.7)_100%)]" />

        <div className="news-front container-x absolute inset-x-0 bottom-0 flex flex-col gap-8 pb-28 md:flex-row md:items-end md:justify-between md:gap-10 md:pb-10">
          <div className="grid min-w-0 items-end md:max-w-[62%] lg:max-w-[46rem] 2xl:max-w-[54rem]" aria-live="polite">
            {slides.map((slide, i) => (
              <article key={slide.slug} aria-label={fill(s.slider.position, { n: i + 1, total: count })} inert={i !== active} className={cn("slide-words col-start-1 row-start-1", i > 0 && "invisible")}>
                <p className="slide-soft flex flex-wrap items-center gap-x-3 gap-y-2 text-[14px] md:text-[15px]">
                  {slide.category && <span className="rounded-full border border-current px-3.5 py-1 font-semibold leading-tight">{slide.category}</span>}
                  <time dateTime={slide.date}>{slide.dateText}</time>
                  {slide.example && <Placeholder label={slide.example} tone="light" />}
                </p>
                <h3 className="mt-4 font-display text-balance text-[clamp(2.25rem,4.3vw,5rem)] leading-[1] tracking-[-0.025em] md:mt-5">
                  <Link href={`${href}/${slide.slug}`}>{slide.title}</Link>
                </h3>
                <p className="slide-soft mt-6 flex flex-wrap items-center gap-x-7 gap-y-3 text-[15px] font-bold">
                  <Link href={`${href}/${slide.slug}`} aria-label={`${s.read}: ${slide.title}`} className="group inline-flex items-center gap-3">
                    <span className="grid h-9 w-12 place-items-center rounded-full border-[1.5px] border-current transition-colors duration-200 group-hover:border-paper group-hover:bg-paper group-hover:text-forest">
                      <ArrowRight className="size-4" />
                    </span>
                    {s.read}
                  </Link>
                  <Link href={href} className="border-b-[1.5px] border-paper/50 pb-0.5 transition-colors duration-200 hover:border-paper">
                    {s.link}
                  </Link>
                </p>
              </article>
            ))}
          </div>

          {count > 1 && (
            // md: room for the WhatsApp button in the corner
            <div className="flex items-center gap-2.5 md:mr-14 xl:mr-10">
              <button type="button" onClick={() => step(-1)} aria-label={s.slider.previous} className={roundButton}>
                <ArrowRight className="size-4 rotate-180" />
              </button>
              <div ref={strip} className="flex h-[4.75rem] gap-1.5 rounded-[14px] bg-paper p-1.5 md:h-[6.25rem]">
                {slides.map((slide, i) => (
                  <button
                    key={slide.slug}
                    type="button"
                    onClick={() => goTo(i)}
                    aria-label={fill(s.slider.show, { title: slide.title })}
                    aria-current={i === active || undefined}
                    className={cn("group relative overflow-hidden rounded-[9px] transition-[width] duration-700 ease-out motion-reduce:transition-none", i === active ? "w-16 md:w-[5.75rem]" : "w-8 md:w-12")}
                  >
                    {slide.thumb}
                    {i === active ? (
                      <span aria-hidden="true" className="absolute inset-y-0 left-0 hidden w-[calc(var(--p,0)*100%)] border-r-2 border-sun bg-forest-deep/45 [.news-live_&]:block" />
                    ) : (
                      <span aria-hidden="true" className="absolute inset-0 bg-forest-deep/35 transition-opacity duration-200 group-hover:opacity-0" />
                    )}
                  </button>
                ))}
              </div>
              <button type="button" onClick={() => step(1)} aria-label={s.slider.next} className={roundButton}>
                <ArrowRight className="size-4" />
              </button>
            </div>
          )}
        </div>
        {children}
      </div>
    </div>
  );
}
