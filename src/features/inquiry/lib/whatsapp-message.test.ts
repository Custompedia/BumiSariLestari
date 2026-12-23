import { describe, expect, it } from "vitest";
import en from "@/shared/i18n/dictionaries/en.json";
import id from "@/shared/i18n/dictionaries/id.json";
import type { Inquiry } from "./schema";
import { inquiryMessage } from "./whatsapp-message";

const NAMES: Record<string, string> = { "sweet-potato": "Sweet Potato", "kabocha-pumpkin": "Kabocha Pumpkin" };
const productName = (slug: string) => NAMES[slug] ?? slug;

const FULL: Inquiry = {
  name: "Jane Tan",
  company: "FreshCo Pte Ltd",
  email: "jane@freshco.sg",
  phone: "+65 8123 4567",
  country: "Singapore",
  products: [
    { slug: "sweet-potato", quantity: 2, unit: "container40" },
    { slug: "kabocha-pumpkin", quantity: 1500, unit: "kg" },
  ],
  shipping: "sea",
  message: "Weekly supply from March.",
};

describe("inquiryMessage", () => {
  it("lists every field with its label", () => {
    expect(inquiryMessage(FULL, "en", en.inquiry, productName)).toBe(
      [
        "Hello Bumi Sari Lestari, I would like to request a quotation.",
        "",
        "Products:",
        "- Sweet Potato: 2 × 40' container",
        "- Kabocha Pumpkin: 1,500 kg",
        "",
        "Full name: Jane Tan",
        "Company: FreshCo Pte Ltd",
        "Email: jane@freshco.sg",
        "WhatsApp / phone: +65 8123 4567",
        "Destination country: Singapore",
        "Shipping method: Sea freight",
        "Message: Weekly supply from March.",
      ].join("\n"),
    );
  });
  it("leaves out optional fields that are empty", () => {
    const inquiry: Inquiry = { ...FULL, company: undefined, phone: undefined, message: undefined, shipping: "unsure" };
    expect(inquiryMessage(inquiry, "en", en.inquiry, productName).split("\n").slice(6)).toEqual([
      "Full name: Jane Tan",
      "Email: jane@freshco.sg",
      "Destination country: Singapore",
      "Shipping method: Not sure yet",
    ]);
  });
  it("writes Indonesian labels and decimal commas", () => {
    const message = inquiryMessage({ ...FULL, products: [{ slug: "sweet-potato", quantity: 2.5, unit: "ton" }], shipping: "air" }, "id", id.inquiry, productName);
    expect(message).toContain("Halo Bumi Sari Lestari, saya ingin meminta penawaran harga.");
    expect(message).toContain("- Sweet Potato: 2,5 ton");
    expect(message).toContain("Cara kirim: Kirim udara");
  });
});
