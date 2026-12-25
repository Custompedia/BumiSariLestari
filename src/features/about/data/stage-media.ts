import type { PageContent, Photo } from "@/shared/cms";
import type { Stage } from "@/features/export-process";

/** The four stages on this page, one step closer than on Home: the hands, the scale, the table, the truck (a film). */
export function stageMedia(c: PageContent, id: Stage["id"]): Photo & { clip?: string } {
  return id === "shipping" ? { src: "/video/loading.jpg", clip: "/video/loading.mp4" } : c.photo(`about.work.${id}`);
}
