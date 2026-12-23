/**
 * Request a Quote buttons live all over the site (shared/layout, home), the
 * form in features/inquiry, and shared/ never imports features: they meet here.
 */
const OPEN = "inquiry:open";

/** Opens the quote form (features/inquiry/components/InquiryModal.tsx). */
export const openInquiry = () => window.dispatchEvent(new Event(OPEN));

export function onOpenInquiry(open: () => void) {
  window.addEventListener(OPEN, open);
  return () => window.removeEventListener(OPEN, open);
}
