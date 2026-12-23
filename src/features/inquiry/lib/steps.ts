import type { InquiryErrors, InquiryField } from "./schema";

/** The quote form of the Contact page in three short steps: what, where to, who. */
export const STEPS = ["products", "shipping", "details"] as const;
export type Step = 0 | 1 | 2;

const DETAILS: readonly InquiryField[] = ["name", "company", "email", "phone"];

/** The step that shows a field. */
export const stepOf = (field: InquiryField): Step => (field === "products" || field.startsWith("quantity:") ? 0 : DETAILS.includes(field) ? 2 : 1);

/** Only the errors a visitor can see in this step. */
export const errorsIn = (step: Step, errors: InquiryErrors): InquiryErrors => Object.fromEntries(Object.entries(errors).filter(([field]) => stepOf(field as InquiryField) === step));
