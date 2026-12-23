import { UNITS, quantityValue, type CartLine, type Unit } from "@/features/cart/lib/cart";

/**
 * Request a Quote validation (spec §7), shared by the form and, in Plan 3,
 * the POST /api/inquiry handler. Plain TypeScript, no schema library.
 */
export const SHIPPING = ["sea", "air", "unsure"] as const;
export type Shipping = (typeof SHIPPING)[number];

/** Raw form values, as the browser sends them. */
export type InquiryInput = {
  name: string;
  company: string;
  email: string;
  phone: string;
  country: string;
  /** The cart: every product with its own quantity. */
  products: readonly CartLine[];
  shipping: string;
  message: string;
};

/** One field, or the quantity of one product in the cart. */
export type InquiryField = keyof InquiryInput | `quantity:${string}`;

/** Fields in on-screen order; the first invalid one gets focus. */
export const fieldOrder = (slugs: readonly string[]): InquiryField[] => [
  "products",
  ...slugs.map((slug) => `quantity:${slug}` as const),
  "name",
  "company",
  "email",
  "phone",
  "country",
  "shipping",
  "message",
];

/** A valid inquiry: trimmed text, empty optional fields left out, quantities as numbers. */
export type Inquiry = {
  name: string;
  company?: string;
  email: string;
  phone?: string;
  country: string;
  products: { slug: string; quantity: number; unit: Unit }[];
  shipping: Shipping;
  message?: string;
};

/** Error codes; the form shows dictionary `inquiry.errors[code]`. */
export type InquiryError = "required" | "email" | "phone" | "quantity" | "product" | "choice" | "tooLong";
export type InquiryErrors = Partial<Record<InquiryField, InquiryError>>;
export type InquiryResult = { ok: true; data: Inquiry } | { ok: false; errors: InquiryErrors };

/** Longest accepted text per field (the form sets the same maxLength). */
export const MAX_LENGTH = { name: 120, company: 120, email: 254, phone: 40, country: 80, message: 2000 } as const;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE = /^\+?[\d\s().-]+$/;

const isOneOf = (list: readonly string[], value: string) => list.includes(value);

/** Checks an inquiry against the rules in spec §7. `knownProducts` are the product slugs on offer. */
export function validateInquiry(input: InquiryInput, knownProducts: readonly string[]): InquiryResult {
  const errors: InquiryErrors = {};

  const text = (field: keyof typeof MAX_LENGTH, required: boolean) => {
    const value = input[field].trim();
    if (!value) {
      if (required) errors[field] = "required";
      return undefined;
    }
    if (value.length > MAX_LENGTH[field]) errors[field] = "tooLong";
    return value;
  };

  const name = text("name", true);
  const company = text("company", false);
  const email = text("email", true);
  const phone = text("phone", false);
  const country = text("country", true);
  const message = text("message", false);

  if (email && !errors.email && !EMAIL.test(email)) errors.email = "email";
  if (phone && !errors.phone && (!PHONE.test(phone) || phone.replace(/\D/g, "").length < 6)) errors.phone = "phone";

  const slugs = new Set(input.products.map((p) => p.slug));
  const unknown = input.products.some((p) => !knownProducts.includes(p.slug) || !isOneOf(UNITS, p.unit));
  if (!slugs.size || slugs.size !== input.products.length || unknown) errors.products = "product";

  // "10,000" and "10.000" are ten thousand; "2,5" and "2.5" are two and a half (see parseNumber).
  const products = input.products.map((p) => ({ slug: p.slug, quantity: quantityValue(p.quantity), unit: p.unit }));
  input.products.forEach(({ slug, quantity }, i) => {
    if (!quantity.trim()) errors[`quantity:${slug}`] = "required";
    else if (!(products[i].quantity > 0)) errors[`quantity:${slug}`] = "quantity";
  });

  if (!isOneOf(SHIPPING, input.shipping)) errors.shipping = "choice";

  if (Object.keys(errors).length) return { ok: false, errors };
  return {
    ok: true,
    data: {
      name: name as string,
      company,
      email: email as string,
      phone,
      country: country as string,
      products,
      shipping: input.shipping as Shipping,
      message,
    },
  };
}
