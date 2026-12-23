"use client";

import { gsap, ScrollTrigger } from "@/shared/motion/gsap";
import { revealLines } from "@/shared/motion/reveal";
import { scoped } from "@/shared/motion/scoped";
import { settle, WHEEL_STEP, wheelPlace, wheelTop } from "../lib/wheel";

/**
 * Scrolling turns the hill and the products on it. Only two numbers per product
 * change (--angle, --scale); where that is on the screen is up to the CSS, so a
 * resize needs nothing from here.
 */
export const FlagshipMotion = scoped(
  (root, lead) => {
    const stage = root.querySelector<HTMLElement>(".wheel-stage")!;
    const disc = root.querySelector<HTMLElement>(".wheel-disc")!;
    const products = gsap.utils.toArray<HTMLElement>(".wheel-product", root);
    const items = products.map((p) => p.querySelector<HTMLElement>(".wheel-item")!);
    const count = products.length;
    const turn = { scroll: 0, spin: -1.6 };
    let top = -2;

    const draw = () => {
      const at = settle(turn.scroll) + turn.spin;
      gsap.set(disc, { rotation: -at * WHEEL_STEP });
      items.forEach((item, i) => {
        const { angle, scale, opacity } = wheelPlace(i, at, count);
        item.style.setProperty("--angle", `${angle}deg`);
        item.style.setProperty("--scale", `${scale}`);
        item.style.setProperty("--fade", `${opacity}`);
        item.style.visibility = opacity > 0 ? "visible" : "hidden";
      });
      const now = turn.spin < -0.2 ? -1 : wheelTop(at, count); // no names while the opening still rolls
      if (now === top) return;
      top = now;
      products.forEach((p, i) => p.toggleAttribute("data-top", i === now));
    };

    const scene = ScrollTrigger.create({
      trigger: root,
      start: "top top",
      end: () => `bottom-=${window.innerWidth * 0.14} bottom`, // .wheel-track is this much longer
      onUpdate: (self) => {
        turn.scroll = self.progress * (count - 1);
        draw();
      },
      onRefresh: (self) => {
        turn.scroll = self.progress * (count - 1);
        draw();
      },
    });
    turn.scroll = scene.progress * (count - 1);
    draw();

    // Opening: the hill rises and rolls the first product to the top.
    const title = root.querySelector<HTMLElement>(".wheel-title")!;
    gsap.set([title, ".wheel-hill"], { visibility: "visible" });
    revealLines(title, { immediate: true, delay: lead + 0.1 });
    gsap.from([".wheel-hill", ".wheel-list"], { y: () => window.innerHeight * 0.5, duration: 1.5, ease: "power3.out", delay: lead * 0.5, clearProps: "transform" });
    gsap.to(turn, { spin: 0, duration: 1.9, ease: "power3.out", delay: lead * 0.5, onUpdate: draw });

    // "See the product" follows the mouse over a product.
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const pill = root.querySelector<HTMLElement>(".wheel-pointer")!;
    const x = gsap.quickTo(pill, "x", { duration: 0.45, ease: "power3.out" });
    const y = gsap.quickTo(pill, "y", { duration: 0.45, ease: "power3.out" });
    const move = (e: PointerEvent) => {
      const box = stage.getBoundingClientRect();
      const over = (e.target as Element).closest(".wheel-item") !== null;
      const px = e.clientX - box.left;
      const py = e.clientY - box.top;
      if (over && !pill.hasAttribute("data-on")) {
        x(px, px);
        y(py, py);
      } else {
        x(px);
        y(py);
      }
      pill.toggleAttribute("data-on", over);
    };
    const leave = () => pill.removeAttribute("data-on");
    stage.addEventListener("pointermove", move);
    stage.addEventListener("pointerleave", leave);
    return () => {
      stage.removeEventListener("pointermove", move);
      stage.removeEventListener("pointerleave", leave);
    };
  },
  { immediate: true },
);
