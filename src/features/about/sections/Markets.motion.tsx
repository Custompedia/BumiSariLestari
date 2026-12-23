"use client";

import { animateWorldMap } from "@/features/markets/components/WorldMap.motion";
import { scoped } from "@/shared/motion/scoped";
import { animateChapterHead, leaveChapter } from "../lib/chapter";

export const MarketsMotion = scoped((root) => {
  animateChapterHead(root);
  animateWorldMap(root);
  leaveChapter(root);
});
