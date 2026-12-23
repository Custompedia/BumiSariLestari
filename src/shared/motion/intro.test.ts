import { beforeEach, describe, expect, it, vi } from "vitest";

// The gate is module state: load a fresh copy for every test.
let intro: typeof import("./intro");
beforeEach(async () => {
  vi.resetModules();
  intro = await import("./intro");
});

describe("intro gate", () => {
  it("holds callbacks until it opens and passes the lead time", () => {
    const cb = vi.fn();
    intro.whenIntroOpen(cb);
    expect(cb).not.toHaveBeenCalled();
    intro.openIntro(0.4);
    expect(cb).toHaveBeenCalledExactlyOnceWith(0.4);
  });

  it("runs callbacks right away, without lead, once open", () => {
    intro.openIntro(0.4);
    const cb = vi.fn();
    intro.whenIntroOpen(cb);
    expect(intro.isIntroOpen()).toBe(true);
    expect(cb).toHaveBeenCalledExactlyOnceWith(0);
  });

  it("does not run a cancelled callback, and opens only once", () => {
    const cancelled = vi.fn();
    const kept = vi.fn();
    intro.whenIntroOpen(cancelled)();
    intro.whenIntroOpen(kept);
    intro.openIntro();
    intro.openIntro();
    expect(cancelled).not.toHaveBeenCalled();
    expect(kept).toHaveBeenCalledTimes(1);
  });

  it("holds callbacks again after it closes", () => {
    intro.openIntro();
    intro.closeIntro();
    const cb = vi.fn();
    intro.whenIntroOpen(cb);
    expect(cb).not.toHaveBeenCalled();
    intro.openIntro(0.4);
    expect(cb).toHaveBeenCalledExactlyOnceWith(0.4);
  });
});
