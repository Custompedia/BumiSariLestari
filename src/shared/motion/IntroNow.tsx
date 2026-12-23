"use client";

import { useLayoutEffect } from "react";
import { openIntro } from "./intro";

/** For a document without the loader (404): lets the opening animations start right away. */
export function IntroNow() {
  useLayoutEffect(() => openIntro(), []);
  return null;
}
