import { describe, expect, it } from "vitest";
import { formatWhatsApp, waLink } from "./whatsapp";

describe("waLink", () => {
  it("keeps digits only and encodes the message", () => {
    expect(waLink("+62 815-3333-4490", "Hello there")).toBe("https://wa.me/6281533334490?text=Hello%20there");
  });
  it("omits text when there is no message", () => {
    expect(waLink("6281533334490")).toBe("https://wa.me/6281533334490");
  });
  it("leaves a number from another country in one piece", () => {
    expect(formatWhatsApp("6591234567")).toBe("+6591234567");
  });
});

describe("formatWhatsApp", () => {
  it("formats an Indonesian E.164 number for display", () => {
    expect(formatWhatsApp("6281533334490")).toBe("+62 815-3333-4490");
  });
});
