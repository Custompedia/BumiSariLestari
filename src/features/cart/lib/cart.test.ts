import { describe, expect, it } from "vitest";
import { changeUnit, parseCart, quantityValue, setLine, startAmount, stepAmount, type CartLine } from "./cart";

const MELON: CartLine = { slug: "rock-melon", quantity: "2", unit: "ton" };
const SALAK: CartLine = { slug: "salak", quantity: "500", unit: "kg" };

describe("stepAmount", () => {
  it("moves by the step of the unit", () => {
    expect(stepAmount({ quantity: "1", unit: "ton" }, 1).quantity).toBe("1.5");
    expect(stepAmount({ quantity: "500", unit: "kg" }, -1).quantity).toBe("400");
    expect(stepAmount({ quantity: "2,5", unit: "ton" }, 1).quantity).toBe("3");
  });
  it("never reaches zero", () => {
    expect(stepAmount({ quantity: "0.5", unit: "ton" }, -1).quantity).toBe("0.5");
    expect(stepAmount({ quantity: "50", unit: "kg" }, -1).quantity).toBe("50");
  });
  it("starts over from an empty or unreadable quantity", () => {
    expect(stepAmount({ quantity: "", unit: "kg" }, 1).quantity).toBe("500");
    expect(stepAmount({ quantity: "abc", unit: "box" }, -1).quantity).toBe("50");
  });
  it("counts on from thousands without turning them into decimals", () => {
    const next = stepAmount({ quantity: "10,000", unit: "kg" }, 1);
    expect(quantityValue(next.quantity)).toBe(10100);
  });
});

describe("changeUnit", () => {
  it("replaces an untouched starting quantity and keeps a typed one", () => {
    expect(changeUnit(startAmount("ton"), "kg")).toEqual({ quantity: "500", unit: "kg" });
    expect(changeUnit({ quantity: "3", unit: "ton" }, "container20")).toEqual({ quantity: "3", unit: "container20" });
  });
});

describe("setLine", () => {
  it("adds a product once and then changes it in place", () => {
    const lines = setLine(setLine([], MELON), SALAK);
    expect(setLine(lines, { ...MELON, quantity: "4" })).toEqual([{ ...MELON, quantity: "4" }, SALAK]);
  });
});

describe("parseCart", () => {
  it("reads back what was saved", () => {
    expect(parseCart(JSON.stringify([MELON, SALAK]))).toEqual([MELON, SALAK]);
  });
  it("survives an empty, broken or foreign value", () => {
    for (const saved of [null, "", "{", "null", '{"a":1}', "[null, 3]"]) expect(parseCart(saved), String(saved)).toEqual([]);
  });
  it("drops lines it does not understand and doubles", () => {
    expect(parseCart(JSON.stringify([MELON, { slug: "salak", quantity: 5, unit: "kg" }, { ...SALAK, unit: "pallet" }, { ...MELON, quantity: "9" }]))).toEqual([{ ...MELON, quantity: "9" }]);
  });
});
