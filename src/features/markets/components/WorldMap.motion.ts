import { gsap } from "@/shared/motion/gsap";

/** The coastlines draw themselves, the tropics fill in, the pins drop and the route runs out to each active market. Call inside `scoped()`. */
export function animateWorldMap(root: HTMLElement) {
  const all = (selector: string) => root.querySelectorAll(selector);
  gsap
    .timeline({ scrollTrigger: { trigger: root.querySelector(".world-map"), start: "top 70%" } })
    .fromTo(all(".world-coast"), { strokeDasharray: "1 1", strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 2, ease: "power2.inOut", stagger: { amount: 0.3 }, clearProps: "strokeDasharray,strokeDashoffset" }, 0)
    .from(all(".world-tropics"), { opacity: 0, duration: 1.2, ease: "power1.out" }, 1.4)
    .from(all(".world-java"), { opacity: 0, duration: 0.6 }, 1.2)
    .from(all(".world-pin"), { y: -36, opacity: 0, duration: 0.7, ease: "bounce.out", stagger: 0.09 }, 1.3)
    .fromTo(all(".world-route"), { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.9, ease: "power2.inOut" }, 2.1);
}
