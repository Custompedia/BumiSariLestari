import { describe, expect, it } from "vitest";
import { pick } from "./localized";

describe("pick", () => {
  it("returns the value for the locale", () => {
    expect(pick({ en: "Fruits", id: "Buah" }, "id")).toBe("Buah");
    expect(pick({ en: "Fruits", id: "Buah" }, "en")).toBe("Fruits");
  });
});
