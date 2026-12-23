import { describe, expect, it } from "vitest";
import { fill } from "./fill";

describe("fill", () => {
  it("replaces every named value", () => {
    expect(fill("{incoterm} from {currency} {min}", { incoterm: "FOB", currency: "USD", min: 1.2 })).toBe("FOB from USD 1.2");
  });
  it("keeps names it has no value for", () => {
    expect(fill("{a} and {b}", { a: "x" })).toBe("x and {b}");
  });
});
