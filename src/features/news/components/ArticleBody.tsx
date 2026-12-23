import Link from "next/link";
import { Fragment } from "react";
import { cn } from "@/shared/lib/cn";
import { buttonClass } from "@/shared/ui/Button";
import type { NewsBlock, NewsSection, NewsText } from "../types";

function Anchor({ href, nofollow, className, children }: { href: string; nofollow?: boolean; className?: string; children: string }) {
  if (/^[/#]/.test(href)) return <Link href={href} className={className}>{children}</Link>;
  return (
    <a href={href} target="_blank" rel={cn("noopener", nofollow && "nofollow")} className={className}>
      {children}
    </a>
  );
}

const Text = ({ runs }: { runs: NewsText[] }) =>
  runs.map((run, i) =>
    run.href ? (
      <Anchor key={i} href={run.href} nofollow={run.nofollow} className="font-semibold text-forest underline decoration-leaf decoration-2 underline-offset-4 transition-colors hover:text-leaf">
        {run.text}
      </Anchor>
    ) : (
      <Fragment key={i}>{run.text}</Fragment>
    ),
  );

const CALLOUT = { NOTE: "border-forest/40 bg-paper-2", TIP: "border-leaf bg-leaf-soft", WARNING: "border-sun bg-sun/15" } as const;

function Block({ block: b }: { block: NewsBlock }) {
  switch (b.kind) {
    case "paragraph":
      return <p><Text runs={b.text} /></p>;
    case "list": {
      const List = b.ordered ? "ol" : "ul";
      return (
        <List className={cn("grid gap-2.5 pl-6 marker:text-leaf", b.ordered ? "list-decimal" : "list-disc")}>
          {b.items.map((item, i) => (
            <li key={i} className="pl-1.5"><Text runs={item} /></li>
          ))}
        </List>
      );
    }
    case "table":
      return (
        <div role="region" aria-label={b.caption} tabIndex={0} className="overflow-x-auto" data-lenis-prevent>
          <table className="w-full border-collapse text-left text-[16px]">
            <caption className="pb-3 text-left text-[14px] text-muted">{b.caption}</caption>
            <thead>
              <tr>{b.header.map((h, i) => <th key={i} scope="col" className="border-b-2 border-forest/40 py-3 pr-5 text-forest">{h}</th>)}</tr>
            </thead>
            <tbody>
              {b.rows.map((row, i) => (
                <tr key={i}>{row.map((cell, j) => <td key={j} className="border-b border-forest/15 py-3 pr-5 align-top">{cell}</td>)}</tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    case "quote":
      return (
        <blockquote className="my-6 font-display text-[clamp(1.6rem,2.6vw,2.4rem)] leading-[1.2] tracking-[-0.01em] text-forest">
          <p>{b.text}</p>
          {b.by && <footer className="mt-4 font-sans text-[15px] font-bold tracking-normal">{b.by}</footer>}
        </blockquote>
      );
    case "callout":
      return <p className={cn("rounded-[14px] border px-6 py-5 text-[17px]", CALLOUT[b.tone])}><Text runs={b.text} /></p>;
    case "image":
      return (
        <figure className="my-6 lg:-mx-24">
          {/* eslint-disable-next-line @next/next/no-img-element -- sizes made by Artikel Flow */}
          <img src={b.src} srcSet={b.srcSet} sizes="(min-width: 1024px) 54rem, 100vw" width={b.width} height={b.height} alt={b.alt} loading="lazy" decoding="async" className="h-auto w-full rounded-[20px]" />
          {b.caption && <figcaption className="mt-3 text-[14px] text-muted">{b.caption}</figcaption>}
        </figure>
      );
    case "cta":
      return (
        <p className="py-2">
          <Anchor href={b.href} nofollow={b.nofollow} className={buttonClass({ variant: "outline-dark" })}>{b.label}</Anchor>
        </p>
      );
  }
}

/** The text of an article, built from its blocks. */
export const ArticleBody = ({ sections }: { sections: NewsSection[] }) =>
  sections.map((s) => {
    const Heading = s.level === 3 ? "h3" : "h2";
    return (
      <section key={s.id} id={s.id} className="grid scroll-mt-10 grid-cols-[minmax(0,1fr)] gap-6">
        {s.heading && <Heading className={cn("mt-6 font-display text-balance leading-[1.1] tracking-[-0.015em] text-forest", s.level === 3 ? "text-[1.6rem]" : "text-[clamp(1.9rem,3.2vw,2.75rem)]")}>{s.heading}</Heading>}
        {s.blocks.map((block, i) => <Block key={i} block={block} />)}
      </section>
    );
  });
