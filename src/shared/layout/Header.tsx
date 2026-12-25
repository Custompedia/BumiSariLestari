"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { catalogueHref } from "@/shared/contact/contact";
import { useContact } from "@/shared/contact/ContactProvider";
import type { Locale } from "@/shared/i18n/config";
import type { Dictionary } from "@/shared/i18n/get-dictionary";
import { cn } from "@/shared/lib/cn";
import { useLenis } from "@/shared/motion/SmoothScroll";
import { Button, buttonClass } from "@/shared/ui/Button";
import { ArrowUpRight, Close, Download, Menu } from "@/shared/ui/icons";
import { InquiryButton } from "./InquiryButton";
import { Logo } from "./Logo";
import { NAV_ITEMS } from "./nav";

const subscribe = (onChange: () => void) => {
  window.addEventListener("scroll", onChange, { passive: true });
  return () => window.removeEventListener("scroll", onChange);
};

/** The only copy the header ships to the browser (not the whole dictionary). */
export type HeaderCopy = {
  nav: Dictionary["nav"];
  actions: Pick<Dictionary["actions"], "quote" | "catalogue" | "catalogueMessage">;
  skip: Dictionary["skip"];
};

type Props = {
  lang: Locale;
  t: HeaderCopy;
  /** Transparent over a dark hero until the page scrolls. */
  overlay?: boolean;
  /** Address of the EN/ID switch; by default this page with the other locale. */
  switchHref?: string;
};

export function Header({ lang, t, overlay = false, switchHref }: Props) {
  const pathname = usePathname();
  const lenis = useLenis();
  // The menu counts as open only on the page it was opened on, so navigating closes it.
  const [openPath, setOpenPath] = useState<string | null>(null);
  const open = openPath === pathname;
  const menuRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const scrolled = useSyncExternalStore(subscribe, () => window.scrollY > 48, () => false);
  const solid = !overlay || scrolled || open;

  useEffect(() => {
    if (!open) return;
    const instance = lenis.current;
    instance?.stop();
    document.documentElement.style.overflow = "hidden";
    return () => {
      instance?.start();
      document.documentElement.style.overflow = "";
    };
  }, [open, lenis]);

  // The desktop nav takes over from lg: close the menu when the viewport grows past it.
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const onChange = (e: MediaQueryListEvent) => {
      if (e.matches) setOpenPath(null);
    };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  // Focus moves into the menu, stays there (Tab wraps), and Escape hands it back to the toggle.
  useEffect(() => {
    if (!open) return;
    const menu = menuRef.current;
    if (!menu) return;
    const focusables = () => Array.from(menu.querySelectorAll<HTMLElement>("a[href], button:not([disabled])"));
    focusables()[0]?.focus();
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpenPath(null);
        toggleRef.current?.focus();
        return;
      }
      if (e.key !== "Tab") return;
      const items = focusables();
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      const active = document.activeElement;
      if (e.shiftKey && (active === first || !menu.contains(active))) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && (active === last || !menu.contains(active))) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open]);

  const contact = useContact();
  const other: Locale = lang === "en" ? "id" : "en";
  const otherHref = switchHref ?? pathname.replace(/^\/(en|id)(?=\/|$)/, `/${other}`);
  const catalogue = catalogueHref(contact, t.actions.catalogueMessage);
  const close = () => setOpenPath(null);

  // The menu panel is a sibling of <header>, not a child: the header's backdrop-filter makes it the
  // containing block for fixed descendants, which would shrink the panel to the header's box.
  return (
    <>
      <header
        className={cn(
          "fixed inset-x-0 top-0 z-50 transition-[background-color,color,box-shadow] duration-300",
          solid ? "bg-paper/95 text-forest shadow-[0_1px_0_rgb(20_32_26/0.08)] backdrop-blur" : "text-paper",
        )}
      >
        <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:rounded-full focus:bg-paper focus:px-4 focus:py-2 focus:text-forest">
          {t.skip}
        </a>
        <div className="container-x flex h-20 items-center justify-between gap-3 sm:gap-6">
          <Link href={`/${lang}`} aria-label={t.nav.home} onClick={close} className="min-w-0 rounded-full bg-paper px-4 py-2.5 lg:shrink-0">
            <Logo alt="" className="h-auto w-[12.6rem] max-w-full lg:w-[15.1rem]" />
          </Link>

          <nav aria-label={t.nav.label} className="hidden lg:block">
            <ul className="flex gap-7 text-[15px] font-semibold xl:gap-9">
              {NAV_ITEMS.map((item) => {
                const href = `/${lang}/${item.href}`;
                const current = pathname.startsWith(href);
                return (
                  <li key={item.key}>
                    <Link href={href} aria-current={current ? "page" : undefined} className={cn("py-2 transition-opacity hover:opacity-70", current && "underline decoration-2 underline-offset-8")}>
                      {t.nav[item.key]}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="flex shrink-0 items-center gap-2 sm:gap-6">
            <Link href={otherHref} hrefLang={other} aria-label={t.nav.language} onClick={close} className="-mx-2 -my-3 px-2 py-3 text-[13px] font-bold tracking-wider whitespace-nowrap">
              <span>{lang.toUpperCase()}</span>
              <span className="opacity-50"> / {other.toUpperCase()}</span>
            </Link>
            {/* Request a Quote is not here: the tab on the right edge has it (InquiryTab) */}
            <a
              href={catalogue}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden items-center gap-2 text-[14px] font-bold transition-opacity hover:opacity-70 lg:inline-flex"
            >
              <Download className="size-4" />
              {t.actions.catalogue}
            </a>
            <button
              type="button"
              ref={toggleRef}
              className="-mr-2 grid size-10 place-items-center lg:hidden"
              aria-expanded={open}
              aria-controls="site-menu"
              onClick={() => setOpenPath(open ? null : pathname)}
            >
              {open ? <Close className="size-6" /> : <Menu className="size-6" />}
              <span className="sr-only">{open ? t.nav.close : t.nav.menu}</span>
            </button>
          </div>
        </div>
      </header>

      <div id="site-menu" ref={menuRef} hidden={!open} className="fixed inset-x-0 bottom-0 top-20 z-50 overflow-y-auto bg-forest text-paper lg:hidden" data-lenis-prevent>
        <nav aria-label={t.nav.label} className="container-x flex min-h-full flex-col justify-between gap-12 py-10">
          <ul className="grid gap-2">
            {NAV_ITEMS.map((item) => (
              <li key={item.key}>
                <Link href={`/${lang}/${item.href}`} onClick={close} className="block py-2 font-display text-[clamp(2rem,9vw,3.25rem)] leading-tight">
                  {t.nav[item.key]}
                </Link>
              </li>
            ))}
          </ul>
          <div className="flex flex-wrap gap-3 pb-24">
            <InquiryButton onClick={close} className={buttonClass()}>
              {t.actions.quote}
              <ArrowUpRight className="size-[18px]" />
            </InquiryButton>
            <Button href={catalogue} external variant="outline-light" icon={<Download className="size-[18px]" />} iconPosition="start">
              {t.actions.catalogue}
            </Button>
          </div>
        </nav>
      </div>
    </>
  );
}
