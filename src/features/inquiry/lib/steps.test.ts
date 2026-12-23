import { describe, expect, it } from "vitest";
import { fieldOrder } from "./schema";
import { errorsIn, stepOf } from "./steps";

describe("steps of the quote form", () => {
  it("shows every field in the order of the form", () => {
    const steps = fieldOrder(["salak"]).map((field) => [field, stepOf(field)]);
    expect(Object.fromEntries(steps)).toEqual({ products: 0, "quantity:salak": 0, country: 1, shipping: 1, message: 1, name: 2, company: 2, email: 2, phone: 2 });
  });
  it("keeps only the errors of one step", () => {
    const errors = { products: "product", "quantity:salak": "required", country: "required", email: "email" } as const;
    expect(errorsIn(0, errors)).toEqual({ products: "product", "quantity:salak": "required" });
    expect(errorsIn(1, errors)).toEqual({ country: "required" });
    expect(errorsIn(2, errors)).toEqual({ email: "email" });
  });
});
