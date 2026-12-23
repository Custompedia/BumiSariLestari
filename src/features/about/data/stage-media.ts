import type { Stage } from "@/features/export-process";

type Media = { image: string; focus?: string; clip?: string };

/** The four stages on this page, one step closer than on Home: the hands, the scale, the table, the truck. */
export const STAGE_MEDIA: Record<Stage["id"], Media> = {
  sorting: { image: "/img/home/melon-sorting.jpg", focus: "78% 50%" },
  "quality-control": { image: "/img/home/weighing-wide.jpg", focus: "50% 60%" },
  packing: { image: "/img/home/packing-team.jpg", focus: "50% 70%" },
  shipping: { image: "/video/loading.jpg", clip: "/video/loading.mp4" },
};
