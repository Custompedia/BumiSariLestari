import "server-only";
import { cache } from "react";
import { connection } from "next/server";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { readPreviewSnapshot, readSnapshot, type EdgeCache, type Preview } from "./read";
import { pageContent } from "./page-content";
import { NO_CMS, type Snapshot } from "./types";

export type { PageContent, Photo } from "./page-content";
export type { Preview, Snapshot };

/**
 * Whether this build has the CMS's databases (next.config.ts looks them up in wrangler.jsonc). Without them every page
 * is built ahead and served as a file, as fast as can be; with them each visit asks the CMS what is live.
 */
export const CMS_ON = process.env.CMS_ON === "1";

/** The Worker's bindings, or null outside one (`next start`, or `next dev` without the local database). */
async function bindings() {
  try {
    return await getCloudflareContext({ async: true });
  } catch {
    return null;
  }
}

/** Cloudflare's cache; Node has none. */
const edgeCache = () => (globalThis as { caches?: { default?: EdgeCache } }).caches?.default;

/** What the CMS has live, once per request; never part of the build. */
export const getCms = cache(async (): Promise<Snapshot> => {
  if (!CMS_ON) return NO_CMS;
  await connection();
  const cf = await bindings();
  return readSnapshot(cf?.env ?? null, { cache: edgeCache(), waitUntil: cf ? (work) => cf.ctx.waitUntil(work) : undefined });
});

/** The draft behind `?preview=<token>`, laid over the live content; null when the link is unknown or expired. */
export const getPreview = cache(async (token: string): Promise<Preview | null> => {
  const [cf, live] = await Promise.all([bindings(), getCms()]);
  return readPreviewSnapshot(cf?.env ?? null, token, live);
});

/** What this request shows instead of the live content, once a page was opened through a Preview link. */
const view = cache((): { draft: Snapshot | null } => ({ draft: null }));

/** What this request shows: the live content, or the draft openPreview() put in its place. */
export const getContent = async () => view().draft ?? getCms();

/** The texts, photos and settings of the pages; every lookup falls back on what ships with the site. */
export const getPageContent = async () => pageContent(await getContent());

/**
 * To call first in a page (and in its generateMetadata): shows the draft of a page behind `?preview=<token>`.
 * Undefined on a normal visit; `draft` is false when the link is over. Without a CMS the address is left unread, so
 * the page can be built ahead.
 */
export async function openPreview(searchParams: Promise<Record<string, string | string[] | undefined>>): Promise<{ draft: boolean } | undefined> {
  if (!CMS_ON) return undefined;
  const token = (await searchParams).preview;
  if (typeof token !== "string") return undefined;
  const preview = await getPreview(token);
  if (preview?.kind !== "page") return { draft: false };
  view().draft = preview.snapshot;
  return { draft: true };
}
