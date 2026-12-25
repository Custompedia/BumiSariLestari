/** wa.me link for a phone number (any formatting) with an optional prefilled message. */
export function waLink(number: string, message?: string) {
  const digits = number.replace(/\D/g, "");
  return `https://wa.me/${digits}${message ? `?text=${encodeURIComponent(message)}` : ""}`;
}

/** "6281533334490" -> "+62 815-3333-4490"; a number from another country keeps its digits together. */
export function formatWhatsApp(e164: string) {
  const d = e164.replace(/\D/g, "");
  if (!/^62\d{9,}$/.test(d)) return `+${d}`;
  return `+${d.slice(0, 2)} ${d.slice(2, 5)}-${d.slice(5, 9)}-${d.slice(9)}`;
}
