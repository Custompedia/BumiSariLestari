import { describe, expect, it } from "vitest";
import { MAX_NUMBER, parseNumber } from "./parse-number";

describe("parseNumber", () => {
  it.each([
    ["10", 10, 0],
    ["10,000", 10000, 0],
    ["10.000", 10000, 0],
    ["1.000", 1000, 0],
    ["1,000", 1000, 0],
    ["1.000.000", 1000000, 0],
    ["1.000,5", 1000.5, 1],
    ["1,000.5", 1000.5, 1],
    ["1.000,55", 1000.55, 2],
    ["2.5", 2.5, 1],
    ["2,5", 2.5, 1],
    ["1,5", 1.5, 1],
    ["0.25", 0.25, 2],
  ])("reads %s as %d with %d decimals", (text, value, decimals) => {
    expect(parseNumber(text)).toEqual({ value, decimals });
  });
  it.each(["abc", "", "1e20", "-5", "1,00,000", "1.2.3", "1,000,5", "1.0000", "1.000.00", "12.3456", "1,,5", "5.", ".5", "1 000"])(
    "rejects %j",
    (text) => expect(parseNumber(text)).toBeNull(),
  );
  it("rejects values above the cap", () => {
    expect(parseNumber(String(MAX_NUMBER))).not.toBeNull();
    expect(parseNumber("1000000001")).toBeNull();
    expect(parseNumber("99999999999999999999")).toBeNull();
  });
});
