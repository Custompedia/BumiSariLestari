import { describe, expect, it } from "vitest";
import type { CartLine } from "@/features/cart/lib/cart";
import { fieldOrder, validateInquiry, type InquiryInput } from "./schema";

const KNOWN = ["sweet-potato", "kabocha-pumpkin"];

const LINE: CartLine = { slug: "sweet-potato", quantity: "2,5", unit: "ton" };

const VALID: InquiryInput = {
  name: "  Jane Tan ",
  company: "",
  email: "jane@freshco.sg",
  phone: "+65 8123 4567",
  country: "Singapore",
  products: [LINE],
  shipping: "sea",
  message: "",
};

const check = (patch: Partial<InquiryInput>) => validateInquiry({ ...VALID, ...patch }, KNOWN);

describe("validateInquiry", () => {
  it("accepts a complete inquiry and returns clean data", () => {
    expect(validateInquiry(VALID, KNOWN)).toEqual({
      ok: true,
      data: {
        name: "Jane Tan",
        company: undefined,
        email: "jane@freshco.sg",
        phone: "+65 8123 4567",
        country: "Singapore",
        products: [{ slug: "sweet-potato", quantity: 2.5, unit: "ton" }],
        shipping: "sea",
        message: undefined,
      },
    });
  });
  it("flags every required field that is empty", () => {
    expect(check({ name: " ", email: "", country: "", products: [] })).toEqual({
      ok: false,
      errors: { name: "required", email: "required", country: "required", products: "product" },
    });
  });
  it("rejects a malformed email or phone number", () => {
    expect(check({ email: "jane@", phone: "call me" })).toEqual({ ok: false, errors: { email: "email", phone: "phone" } });
  });
  it("accepts only a positive quantity", () => {
    for (const quantity of ["0", "-5", "abc", "1e3"]) expect(check({ products: [{ ...LINE, quantity }] }), quantity).toEqual({ ok: false, errors: { "quantity:sweet-potato": "quantity" } });
  });
  it("reads thousands and decimal separators in both locales", () => {
    const q = (quantity: string) => {
      const r = check({ products: [{ ...LINE, quantity }] });
      return r.ok ? r.data.products[0].quantity : r.errors["quantity:sweet-potato"];
    };
    expect(q("10,000")).toBe(10000);
    expect(q("10.000")).toBe(10000);
    expect(q("1.000,5")).toBe(1000.5);
    expect(q("1,000.5")).toBe(1000.5);
    expect(q("2.5")).toBe(2.5);
    expect(q("2,5")).toBe(2.5);
    expect(q("1,5")).toBe(1.5);
    expect(q("abc")).toBe("quantity");
    expect(q("0")).toBe("quantity");
    expect(q("1e20")).toBe("quantity");
    expect(q("1000000001")).toBe("quantity");
  });
  it("rejects products and shipping methods that are not on the list", () => {
    expect(check({ products: [{ ...LINE, slug: "durian" }], shipping: "rail" })).toEqual({
      ok: false,
      errors: { products: "product", shipping: "choice" },
    });
  });
  it("checks the quantity of every product on its own", () => {
    const kabocha: CartLine = { slug: "kabocha-pumpkin", quantity: "", unit: "box" };
    expect(check({ products: [LINE, kabocha] })).toEqual({ ok: false, errors: { "quantity:kabocha-pumpkin": "required" } });
  });
  it("rejects the same product twice and units we do not use", () => {
    expect(check({ products: [LINE, LINE] })).toEqual({ ok: false, errors: { products: "product" } });
    expect(check({ products: [{ ...LINE, unit: "pallet" as CartLine["unit"] }] })).toEqual({ ok: false, errors: { products: "product" } });
  });
  it("puts the focus on the cart before the contact fields, as on screen", () => {
    expect(fieldOrder(["salak"]).slice(0, 3)).toEqual(["products", "quantity:salak", "name"]);
  });
  it("limits the length of free text", () => {
    expect(check({ message: "x".repeat(2001) })).toEqual({ ok: false, errors: { message: "tooLong" } });
  });
});
