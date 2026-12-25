"use client";

import { useEffect, useRef } from "react";

const ENABLED = "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)";

/** Points of the stem, from the pointer to the leaf. */
const POINTS = 7;
/** How fast each point follows the one before it, per second. */
const FOLLOW = 42;
/** Where the leaf points when the pointer is still, in degrees: up and to the left, clear of the arrow. */
const REST = -120;

/** Typing, and the map (which keeps the pointer to itself), need a clear pointer. */
const PLAIN = 'input:not([type="checkbox"], [type="radio"]), textarea, select, iframe';
const LINK = 'a[href], button, summary, [role="button"], label:has(input[type="checkbox"], input[type="radio"])';

type Label = "view" | "read";

/**
 * A leaf of the logo on a thin stem that trails the mouse pointer (ref. the dot of Kadanglabo and the threads of
 * Sajiwa). Over links it opens into a ring, over photos with data-cursor="view" or "read" into a disc with that word.
 * The system's own pointer stays. Look: globals.css, ".cursor". Not on touch screens or with reduced motion.
 *
 * It is a popover so that it can stand above the quote form, which the browser draws over everything else.
 */
export function Cursor({ labels }: { labels: Record<Label, string> }) {
  const root = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mark = useRef<HTMLDivElement>(null);
  const word = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = root.current;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    const leaf = mark.current;
    if (!el || !canvas || !ctx || !leaf) return;

    const mq = window.matchMedia(ENABLED);
    const pointer = { x: 0, y: 0 };
    let points: { x: number; y: number }[] = [];
    let frame = 0;
    let last = 0;
    let turn = REST;
    let dialog: Element | null = null;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.strokeStyle = getComputedStyle(canvas).color;
      ctx.lineWidth = 1.5;
      ctx.lineCap = "round";
    };

    const step = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      // by time, not by frame: the same speed on a 60 Hz and a 144 Hz screen
      const pull = 1 - Math.exp(-FOLLOW * dt);
      let ahead = pointer;
      let distance = 0;
      for (const p of points) {
        p.x += (ahead.x - p.x) * pull;
        p.y += (ahead.y - p.y) * pull;
        distance += Math.abs(ahead.x - p.x) + Math.abs(ahead.y - p.y);
        ahead = p;
      }
      const end = points[POINTS - 1];
      const before = points[POINTS - 3];
      // the tip points away from the stem, and the leaf stands up again once the pointer is still
      const moving = Math.hypot(end.x - before.x, end.y - before.y) > 2;
      const aim = moving ? (Math.atan2(end.y - before.y, end.x - before.x) * 180) / Math.PI : REST;
      const left = ((((aim - turn) % 360) + 540) % 360) - 180; // the shortest way round
      turn += left * (1 - Math.exp(-12 * dt));
      leaf.style.transform = `translate3d(${end.x}px, ${end.y}px, 0)`;
      leaf.style.setProperty("--turn", `${turn}deg`);

      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      ctx.beginPath();
      ctx.moveTo(pointer.x, pointer.y);
      for (let i = 0; i < POINTS - 1; i++) {
        const a = points[i];
        const b = points[i + 1];
        ctx.quadraticCurveTo(a.x, a.y, (a.x + b.x) / 2, (a.y + b.y) / 2);
      }
      ctx.lineTo(end.x, end.y);
      ctx.stroke();

      if (distance > 0.3 || Math.abs(left) > 1) frame = requestAnimationFrame(step);
      else rest();
    };

    // An empty canvas over the whole screen still costs a layer on every frame: none while the pointer is still.
    const rest = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      canvas.style.visibility = "hidden";
    };

    const move = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      if (!("visible" in el.dataset)) {
        // it comes in at the pointer, not from where it left the page
        points = Array.from({ length: POINTS }, () => ({ ...pointer }));
        el.dataset.visible = "";
      }
      if (frame) return;
      canvas.style.visibility = "visible";
      last = performance.now();
      frame = requestAnimationFrame(step);
    };

    const over = (e: PointerEvent) => {
      const target = e.target instanceof Element ? e.target : null;
      const host = target?.closest("dialog") ?? null;
      if (host !== dialog) {
        dialog = host;
        // what opens last is on top
        if (host) {
          el.hidePopover();
          el.showPopover();
        }
      }
      const label = target?.closest<HTMLElement>("[data-cursor]")?.dataset.cursor as Label | undefined;
      if (label && word.current) word.current.textContent = labels[label];
      el.dataset.state = target?.closest(PLAIN) ? "plain" : label ? "label" : target?.closest(LINK) ? "link" : "";
    };

    const leave = () => {
      delete el.dataset.visible;
      rest();
    };
    const down = () => el.toggleAttribute("data-down", true);
    const up = () => el.toggleAttribute("data-down", false);

    let live: AbortController | null = null;
    const stop = () => {
      live?.abort();
      live = null;
      leave();
      if (el.matches(":popover-open")) el.hidePopover();
    };
    const sync = () => {
      stop();
      if (!mq.matches || !el.showPopover) return;
      live = new AbortController();
      const on = { signal: live.signal, passive: true };
      el.showPopover();
      resize();
      window.addEventListener("resize", resize, on);
      window.addEventListener("pointermove", move, on);
      window.addEventListener("pointerdown", down, on);
      window.addEventListener("pointerup", up, on);
      window.addEventListener("pointercancel", up, on);
      document.addEventListener("pointerover", over, on);
      document.documentElement.addEventListener("pointerleave", leave, on);
    };
    sync();
    mq.addEventListener("change", sync);
    return () => {
      mq.removeEventListener("change", sync);
      stop();
    };
  }, [labels]);

  return (
    // inline: it covers the whole page, so it must let clicks through and stay clear even if the stylesheet fails
    <div ref={root} popover="manual" aria-hidden="true" className="cursor" style={{ pointerEvents: "none", background: "none" }}>
      <canvas ref={canvasRef} className="cursor-stem" />
      <div ref={mark} className="cursor-mark">
        <span className="cursor-turn">
          <span className="cursor-leaf" />
        </span>
        <span ref={word} className="cursor-word" />
      </div>
    </div>
  );
}
